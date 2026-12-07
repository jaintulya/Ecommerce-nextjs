import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product as ProductModel, IProduct } from "@/models/Product";
import type { CartItemDTO } from "@/types/order";
import type { CartItemInput } from "@/lib/validations/cart";

interface PopulatedCartItem {
  product: (Pick<
    IProduct,
    "_id" | "id" | "name" | "price" | "images" | "stock" | "isActive"
  >) | null;
  variant: string;
  quantity: number;
}

async function resolveProductsMap(productIds: string[]) {
  const cleanIds = [...new Set(productIds.filter(Boolean))];
  if (cleanIds.length === 0) return new Map<string, IProduct>();

  const objectIds = cleanIds
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const docs = await ProductModel.find({
    isActive: true,
    stock: { $gt: 0 },
    $or: [
      { id: { $in: cleanIds } },
      ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
    ],
  }).lean<IProduct[]>();

  const map = new Map<string, IProduct>();
  for (const doc of docs) {
    map.set(doc.id, doc);
    map.set(doc._id.toString(), doc);
  }
  return map;
}

function serializePopulatedItems(items: PopulatedCartItem[]): CartItemDTO[] {
  const result: CartItemDTO[] = [];
  for (const entry of items) {
    const prod = entry.product;
    if (!prod || prod.isActive === false || prod.stock <= 0) continue;
    const qty = Math.min(Math.max(1, entry.quantity), prod.stock);
    result.push({
      productId: prod.id,
      name: prod.name,
      price: prod.price,
      image: prod.images?.[0] || "/images/products/headphones-1.jpg",
      variant: entry.variant || "Standard Edition",
      quantity: qty,
      stock: prod.stock,
    });
  }
  return result;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId })
    .populate<{ items: PopulatedCartItem[] }>(
      "items.product",
      "_id id name price images stock isActive"
    )
    .lean();

  if (!cart || !Array.isArray(cart.items)) {
    return [];
  }

  return serializePopulatedItems(cart.items);
}

/**
 * Merges guest localStorage items into the user's persisted MongoDB cart:
 * - Same product + variant => quantities summed and capped at available stock
 * - New items => appended
 * - Inactive / missing / out-of-stock products => dropped
 */
export async function mergeCartItems(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const existingIds = (existingCart?.items ?? []).map((i) =>
    i.product.toString()
  );
  const incomingIds = guestItems.map((i) => i.productId);
  const productMap = await resolveProductsMap([...existingIds, ...incomingIds]);

  const merged = new Map<
    string,
    { product: mongoose.Types.ObjectId; variant: string; quantity: number; stock: number }
  >();

  for (const item of existingCart?.items ?? []) {
    const prod = productMap.get(item.product.toString());
    if (!prod) continue;
    const variant = item.variant || "Standard Edition";
    const key = `${prod._id.toString()}::${variant}`;
    const prev = merged.get(key);
    const nextQty = Math.min((prev?.quantity ?? 0) + item.quantity, prod.stock);
    if (nextQty > 0) {
      merged.set(key, {
        product: prod._id,
        variant,
        quantity: nextQty,
        stock: prod.stock,
      });
    }
  }

  for (const item of guestItems) {
    const prod = productMap.get(item.productId);
    if (!prod) continue;
    const variant = item.variant || "Standard Edition";
    const key = `${prod._id.toString()}::${variant}`;
    const prev = merged.get(key);
    const nextQty = Math.min((prev?.quantity ?? 0) + item.quantity, prod.stock);
    if (nextQty > 0) {
      merged.set(key, {
        product: prod._id,
        variant,
        quantity: nextQty,
        stock: prod.stock,
      });
    }
  }

  const nextDbItems = Array.from(merged.values()).map(
    ({ product, variant, quantity }) => ({
      product,
      variant,
      quantity,
    })
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: nextDbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return getUserCart(userId);
}

/**
 * Replaces the logged-in user's MongoDB cart with the authoritative item list.
 */
export async function replaceUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const productMap = await resolveProductsMap(items.map((i) => i.productId));

  const deduped = new Map<
    string,
    { product: mongoose.Types.ObjectId; variant: string; quantity: number }
  >();

  for (const item of items) {
    const prod = productMap.get(item.productId);
    if (!prod) continue;
    const variant = item.variant || "Standard Edition";
    const key = `${prod._id.toString()}::${variant}`;
    const existing = deduped.get(key);
    const nextQty = Math.min((existing?.quantity ?? 0) + item.quantity, prod.stock);
    if (nextQty > 0) {
      deduped.set(key, {
        product: prod._id,
        variant,
        quantity: nextQty,
      });
    }
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: Array.from(deduped.values()) } },
    { upsert: true, returnDocument: "after" }
  );

  return getUserCart(userId);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
