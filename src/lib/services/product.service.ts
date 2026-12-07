import "server-only";
import mongoose from "mongoose";
import { unstable_cache } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { Product as ProductModel, IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import type { Product, ProductFacets, ProductsResponse } from "@/types/product";
import type { ProductFormValues } from "@/lib/validations/product";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

type LeanProductDoc = Omit<IProduct, keyof mongoose.Document> & {
  _id: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export function serializeProduct(doc: LeanProductDoc): Product {
  const numReviews = typeof doc.numReviews === "number" ? doc.numReviews : 0;
  return {
    id: doc.id,
    mongoId: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    price: doc.price,
    originalPrice: doc.originalPrice,
    formattedPrice: `$${Number(doc.price).toFixed(2)}`,
    brand: doc.brand || "Nova Studio",
    category: doc.category,
    subCategory: doc.subCategory,
    rating: Number(doc.rating ?? 0),
    numReviews,
    reviewCount: numReviews,
    stock: Number(doc.stock ?? 0),
    images: doc.images?.length ? doc.images : ["/images/products/headphones-1.jpg"],
    badge: doc.badge,
    variants: Array.isArray(doc.variants) ? doc.variants : [],
    specs: Array.isArray(doc.specs) ? doc.specs : [],
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

export interface ListProductsParams {
  category?: string;
  subCategory?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  includeFacets?: boolean;
}

export async function listProducts(
  params: ListProductsParams = {}
): Promise<ProductsResponse> {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (!params.includeInactive) {
    filter.isActive = true;
  }

  if (params.category && params.category !== "all") {
    filter.category = params.category.toLowerCase().trim();
  }

  if (params.subCategory && params.subCategory !== "all") {
    filter.subCategory = params.subCategory.toLowerCase().trim();
  }

  if (params.brand && params.brand !== "all") {
    filter.brand = new RegExp(`^${escapeRegExp(params.brand.trim())}$`, "i");
  }

  if (
    typeof params.minPrice === "number" ||
    typeof params.maxPrice === "number"
  ) {
    const priceCond: Record<string, number> = {};
    if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
      priceCond.$gte = params.minPrice;
    }
    if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
      priceCond.$lte = params.maxPrice;
    }
    if (Object.keys(priceCond).length > 0) {
      filter.price = priceCond;
    }
  }

  if (params.search && params.search.trim().length > 0) {
    const regex = new RegExp(escapeRegExp(params.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { brand: regex },
      { description: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  let sortStage: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  switch (params.sort) {
    case "price_asc":
      sortStage = { price: 1, _id: 1 };
      break;
    case "price_desc":
      sortStage = { price: -1, _id: -1 };
      break;
    case "rating":
      sortStage = { rating: -1, numReviews: -1 };
      break;
    case "newest":
      sortStage = { createdAt: -1, _id: -1 };
      break;
    default:
      sortStage = { createdAt: -1, _id: 1 };
      break;
  }

  const [docs, total] = await Promise.all([
    ProductModel.find(filter)
      .sort(sortStage)
      .skip(skip)
      .limit(limit)
      .lean<LeanProductDoc[]>(),
    ProductModel.countDocuments(filter),
  ]);

  let facets: ProductFacets | undefined;
  if (params.includeFacets) {
    facets = await getProductFacets();
  }

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    products: docs.map(serializeProduct),
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    facets,
  };
}

export async function getProductFacets(): Promise<ProductFacets> {
  await connectToDatabase();
  const [agg] = await ProductModel.aggregate<{
    categories: string[];
    subCategories: string[];
    brands: string[];
    minPrice: number;
    maxPrice: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        categories: { $addToSet: "$category" },
        subCategories: { $addToSet: "$subCategory" },
        brands: { $addToSet: "$brand" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
      },
    },
  ]);

  return {
    categories: (agg?.categories ?? []).filter(Boolean).sort(),
    subCategories: (agg?.subCategories ?? []).filter(Boolean).sort(),
    brands: (agg?.brands ?? []).filter(Boolean).sort(),
    minPrice: agg?.minPrice ?? 0,
    maxPrice: agg?.maxPrice ?? 1000,
  };
}

export async function findProductDoc(
  idOrObjectId: string,
  includeInactive = false
): Promise<LeanProductDoc | null> {
  await connectToDatabase();
  const baseFilter: Record<string, unknown> = includeInactive
    ? {}
    : { isActive: true };

  if (mongoose.isValidObjectId(idOrObjectId)) {
    const doc = await ProductModel.findOne({
      ...baseFilter,
      $or: [{ id: idOrObjectId }, { _id: new mongoose.Types.ObjectId(idOrObjectId) }],
    }).lean<LeanProductDoc | null>();
    if (doc) return doc;
  }

  return ProductModel.findOne({
    ...baseFilter,
    id: idOrObjectId,
  }).lean<LeanProductDoc | null>();
}

export async function getProductById(
  idOrObjectId: string,
  options: { includeInactive?: boolean } = {}
): Promise<Product | null> {
  const doc = await findProductDoc(idOrObjectId, options.includeInactive);
  return doc ? serializeProduct(doc) : null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  await connectToDatabase();

  const objectIds = ids
    .filter((id) => mongoose.isValidObjectId(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const docs = await ProductModel.find({
    isActive: true,
    $or: [
      { id: { $in: ids } },
      ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
    ],
  }).lean<LeanProductDoc[]>();

  return docs.map(serializeProduct);
}

export const getCachedProductsListing = unstable_cache(
  async (limit = 12) => {
    return listProducts({ limit, page: 1, includeFacets: true });
  },
  ["products-listing"],
  { revalidate: 60, tags: ["products"] }
);

export const getCachedFeaturedProducts = unstable_cache(
  async () => {
    await connectToDatabase();
    const [featured, newArrivals, categoryCounts] = await Promise.all([
      ProductModel.find({ isActive: true })
        .sort({ rating: -1, numReviews: -1 })
        .limit(4)
        .lean<LeanProductDoc[]>(),
      ProductModel.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean<LeanProductDoc[]>(),
      ProductModel.aggregate<{
        _id: { category: string; subCategory: string };
        count: number;
      }>([
        { $match: { isActive: true } },
        {
          $group: {
            _id: { category: "$category", subCategory: "$subCategory" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.category": 1, count: -1 } },
      ]),
    ]);

    return {
      featured: featured.map(serializeProduct),
      newArrivals: newArrivals.map(serializeProduct),
      categoryCounts,
    };
  },
  ["home-featured-products"],
  { revalidate: 60, tags: ["products"] }
);

export const getCachedProductById = (id: string) =>
  unstable_cache(
    async () => getProductById(id),
    [`product-detail-${id}`],
    { revalidate: 60, tags: ["products", `product-${id}`] }
  )();

export const getCachedCategoryProducts = (
  category?: string,
  subCategory?: string,
  limit = 24
) =>
  unstable_cache(
    async () => listProducts({ category, subCategory, limit, page: 1 }),
    [`category-${category || "all"}-${subCategory || "all"}-${limit}`],
    { revalidate: 60, tags: ["products"] }
  )();

export async function getStaticParamProductIds(limit = 12): Promise<string[]> {
  await connectToDatabase();
  const docs = await ProductModel.find({ isActive: true })
    .sort({ numReviews: -1 })
    .limit(limit)
    .select("id")
    .lean<{ id: string }[]>();
  return docs.map((d) => d.id);
}

function parseVariantsInput(
  productId: string,
  stock: number,
  variantsText?: string
) {
  if (variantsText && variantsText.trim().length > 0) {
    const names = variantsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length > 0) {
      return names.map((name, idx) => ({
        id: `${productId}-v${idx + 1}`,
        name,
        colorCode: idx === 0 ? "#18181b" : idx === 1 ? "#71717a" : "#d97706",
        sku: `SKU-${productId.toUpperCase()}-V${idx + 1}`,
        inStock: stock > 0,
      }));
    }
  }
  return [
    {
      id: `${productId}-standard`,
      name: "Standard Edition",
      colorCode: "#18181b",
      sku: `SKU-${productId.toUpperCase()}-STD`,
      inStock: stock > 0,
    },
    {
      id: `${productId}-signature`,
      name: "Signature Finish",
      colorCode: "#71717a",
      sku: `SKU-${productId.toUpperCase()}-SIG`,
      inStock: stock > 0,
    },
  ];
}

export async function createProduct(values: ProductFormValues): Promise<Product> {
  await connectToDatabase();
  const slugId = `prod-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  const created = await ProductModel.create({
    id: slugId,
    name: values.name,
    description: values.description,
    price: values.price,
    originalPrice: Math.round(values.price * 1.15),
    brand: values.brand || "Nova Studio",
    category: values.category.toLowerCase(),
    subCategory: values.subCategory?.toLowerCase() || "general",
    stock: values.stock,
    images: [values.imageUrl],
    badge: values.badge || "New Arrival",
    variants: parseVariantsInput(slugId, values.stock, values.variantsText),
    specs: [
      { label: "SKU Identifier", value: slugId },
      { label: "Department", value: values.category.toLowerCase() },
      { label: "Subcategory", value: values.subCategory?.toLowerCase() || "general" },
      { label: "Manufacturer", value: values.brand || "Nova Studio" },
      { label: "Warranty", value: "2-Year Direct Guarantee" },
    ],
    rating: 0,
    numReviews: 0,
    isActive: true,
  });

  return serializeProduct(created.toObject());
}

export async function updateProduct(
  idOrObjectId: string,
  values: Partial<ProductFormValues> & { isActive?: boolean }
): Promise<Product | null> {
  const existing = await findProductDoc(idOrObjectId, true);
  if (!existing) return null;

  const updateFields: Record<string, unknown> = {};
  if (values.name !== undefined) updateFields.name = values.name;
  if (values.description !== undefined) updateFields.description = values.description;
  if (values.price !== undefined) updateFields.price = values.price;
  if (values.brand !== undefined) updateFields.brand = values.brand;
  if (values.category !== undefined) {
    updateFields.category = values.category.toLowerCase();
  }
  if (values.subCategory !== undefined) {
    updateFields.subCategory = values.subCategory.toLowerCase() || "general";
  }
  if (values.stock !== undefined) updateFields.stock = values.stock;
  if (values.badge !== undefined) updateFields.badge = values.badge;
  if (values.imageUrl !== undefined) updateFields.images = [values.imageUrl];
  if (values.isActive !== undefined) updateFields.isActive = values.isActive;
  if (values.variantsText !== undefined) {
    updateFields.variants = parseVariantsInput(
      existing.id,
      values.stock ?? existing.stock,
      values.variantsText
    );
  }

  const updated = await ProductModel.findByIdAndUpdate(
    existing._id,
    { $set: updateFields },
    { returnDocument: "after" }
  ).lean<LeanProductDoc | null>();

  return updated ? serializeProduct(updated) : null;
}

export async function deleteOrArchiveProduct(idOrObjectId: string): Promise<{
  deleted: boolean;
  softDeleted: boolean;
  product: Product | null;
}> {
  const existing = await findProductDoc(idOrObjectId, true);
  if (!existing) {
    return { deleted: false, softDeleted: false, product: null };
  }

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    const archived = await ProductModel.findByIdAndUpdate(
      existing._id,
      { $set: { isActive: false } },
      { returnDocument: "after" }
    ).lean<LeanProductDoc | null>();
    return {
      deleted: true,
      softDeleted: true,
      product: archived ? serializeProduct(archived) : serializeProduct(existing),
    };
  }

  await ProductModel.deleteOne({ _id: existing._id });
  return {
    deleted: true,
    softDeleted: false,
    product: serializeProduct(existing),
  };
}
