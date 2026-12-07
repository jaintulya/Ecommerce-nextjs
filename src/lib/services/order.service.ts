import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, IOrder } from "@/models/Order";
import { Product as ProductModel, IProduct } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateOrderTotals } from "@/lib/pricing";
import {
  STOCK_RESTORING_STATUSES,
  validateTransition,
} from "@/lib/order-status";
import type {
  ActorRole,
  OrderDTO,
  OrderStatus,
  ShippingAddress,
} from "@/types/order";

interface PopulatedUserRef {
  _id: mongoose.Types.ObjectId;
  name?: string;
  email?: string;
}

type OrderDocLean = Omit<IOrder, "user" | "statusHistory" | keyof mongoose.Document> & {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId | PopulatedUserRef;
  statusHistory: {
    status: OrderStatus;
    changedBy: mongoose.Types.ObjectId | PopulatedUserRef;
    role: ActorRole;
    note?: string;
    changedAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
};

function isPopulatedUser(
  val: mongoose.Types.ObjectId | PopulatedUserRef
): val is PopulatedUserRef {
  return typeof val === "object" && val !== null && "email" in val;
}

export function serializeOrder(doc: OrderDocLean): OrderDTO {
  const userObj = isPopulatedUser(doc.user) ? doc.user : null;
  const userId = userObj ? userObj._id.toString() : doc.user.toString();

  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId,
    customerName: userObj?.name,
    customerEmail: userObj?.email,
    items: doc.items.map((item) => ({
      productId: item.product.toString(),
      productSlug: item.productSlug,
      name: item.name,
      image: item.image,
      price: item.price,
      variant: item.variant,
      quantity: item.quantity,
    })),
    shippingAddress: doc.shippingAddress,
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    statusHistory: (doc.statusHistory || []).map((entry) => {
      const actor = isPopulatedUser(entry.changedBy) ? entry.changedBy : null;
      return {
        status: entry.status,
        changedBy: actor ? actor._id.toString() : entry.changedBy.toString(),
        changedByName: actor?.name,
        role: entry.role,
        note: entry.note,
        changedAt: new Date(entry.changedAt).toISOString(),
      };
    }),
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt).toISOString()
      : undefined,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `NM-${datePart}-${randomPart}`;
}

export async function placeOrder(
  userId: string,
  shippingAddress: ShippingAddress
): Promise<
  | { ok: true; order: OrderDTO }
  | { ok: false; status: 400 | 409; message: string }
> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !cart.items.length) {
    return {
      ok: false,
      status: 400,
      message: "Your shopping cart is empty. Add items before checking out.",
    };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await ProductModel.find({
    _id: { $in: productIds },
  }).lean<IProduct[]>();

  const productById = new Map<string, IProduct>();
  for (const prod of products) {
    productById.set(prod._id.toString(), prod);
  }

  // Validate active status & sufficient stock before decrementing
  const validatedLines: {
    product: IProduct;
    variant: string;
    quantity: number;
  }[] = [];

  for (const cartItem of cart.items) {
    const prod = productById.get(cartItem.product.toString());
    if (!prod || prod.isActive === false) {
      return {
        ok: false,
        status: 409,
        message: "One or more items in your cart are no longer available.",
      };
    }
    if (prod.stock < cartItem.quantity) {
      return {
        ok: false,
        status: 409,
        message:
          prod.stock === 0
            ? `"${prod.name}" is currently out of stock.`
            : `Only ${prod.stock} unit(s) of "${prod.name}" remain in stock.`,
      };
    }
    validatedLines.push({
      product: prod,
      variant: cartItem.variant || "Standard Edition",
      quantity: cartItem.quantity,
    });
  }

  // Atomically decrement stock with compensating rollback if any item races
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] =
    [];

  for (const line of validatedLines) {
    const updated = await ProductModel.findOneAndUpdate(
      {
        _id: line.product._id,
        isActive: true,
        stock: { $gte: line.quantity },
      },
      { $inc: { stock: -line.quantity } },
      { returnDocument: "after" }
    );

    if (!updated) {
      for (const prev of decremented) {
        await ProductModel.updateOne(
          { _id: prev.productId },
          { $inc: { stock: prev.quantity } }
        );
      }
      return {
        ok: false,
        status: 409,
        message: `"${line.product.name}" ran out of stock while placing your order.`,
      };
    }
    decremented.push({ productId: line.product._id, quantity: line.quantity });
  }

  // Compute totals strictly on the server using live DB product prices
  let subtotal = 0;
  const snapshotItems = validatedLines.map((line) => {
    subtotal += line.product.price * line.quantity;
    return {
      product: line.product._id,
      productSlug: line.product.id,
      name: line.product.name,
      image:
        line.product.images?.[0] || "/images/products/headphones-1.jpg",
      price: line.product.price,
      variant: line.variant,
      quantity: line.quantity,
    };
  });

  const totals = calculateOrderTotals(subtotal);

  let createdOrder;
  try {
    createdOrder = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: snapshotItems,
      shippingAddress,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      total: totals.total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(userId),
          role: "USER",
          note: "Order placed (Cash on Delivery)",
          changedAt: new Date(),
        },
      ],
    });
  } catch (err) {
    for (const prev of decremented) {
      await ProductModel.updateOne(
        { _id: prev.productId },
        { $inc: { stock: prev.quantity } }
      );
    }
    throw err;
  }

  // Clear DB cart after order is safely persisted
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });

  const populated = await Order.findById(createdOrder._id)
    .populate("user", "name email")
    .lean<OrderDocLean | null>();

  return {
    ok: true,
    order: serializeOrder(populated || (createdOrder.toObject() as unknown as OrderDocLean)),
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  reason?: string;
}): Promise<
  | { ok: true; order: OrderDTO }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string }
> {
  await connectToDatabase();

  const query = mongoose.isValidObjectId(params.orderId)
    ? { _id: new mongoose.Types.ObjectId(params.orderId) }
    : { orderNumber: params.orderId };

  const order = await Order.findOne(query);
  if (!order) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  if (
    params.actorRole === "USER" &&
    order.user.toString() !== params.actorId
  ) {
    return {
      ok: false,
      status: 403,
      message: "You do not have permission to modify this order.",
    };
  }

  const check = validateTransition({
    currentStatus: order.status,
    targetStatus: params.targetStatus,
    role: params.actorRole,
    reason: params.reason,
    deliveredAt: order.deliveredAt,
  });

  if (!check.valid) {
    return { ok: false, status: 409, message: check.message };
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = {
    status: params.targetStatus,
  };
  if (params.targetStatus === "DELIVERED") {
    updateSet.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: updateSet,
      $push: {
        statusHistory: {
          status: params.targetStatus,
          changedBy: new mongoose.Types.ObjectId(params.actorId),
          role: params.actorRole,
          note: params.reason?.trim() || undefined,
          changedAt: now,
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .populate("statusHistory.changedBy", "name email")
    .lean<OrderDocLean | null>();

  if (!updated) {
    return {
      ok: false,
      status: 409,
      message: "Order status was modified concurrently. Please refresh and retry.",
    };
  }

  // Restore inventory stock when order is CANCELLED, REJECTED, or RETURNED
  if (STOCK_RESTORING_STATUSES.has(params.targetStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        ProductModel.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } }
        )
      )
    );
  }

  // Record Cash-on-Delivery ledger entries on DELIVERED (+SALE) and RETURNED (-REFUND)
  if (params.targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: updated.total,
          createdAt: now,
        },
      },
      { upsert: true }
    );
  } else if (params.targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(updated.total),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }

  return { ok: true, order: serializeOrder(updated) };
}

export async function getUserOrders(
  userId: string,
  filterGroup?: string
): Promise<OrderDTO[]> {
  await connectToDatabase();

  const filter: Record<string, unknown> = { user: userId };
  if (filterGroup === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterGroup === "delivered") {
    filter.status = "DELIVERED";
  } else if (filterGroup === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterGroup === "returns") {
    filter.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate("user", "name email")
    .lean<OrderDocLean[]>();

  return docs.map(serializeOrder);
}

export async function getOrderByIdForViewer(
  orderId: string,
  viewerId: string,
  viewerRole: ActorRole
): Promise<
  | { ok: true; order: OrderDTO }
  | { ok: false; status: 403 | 404; message: string }
> {
  await connectToDatabase();

  const query = mongoose.isValidObjectId(orderId)
    ? { _id: new mongoose.Types.ObjectId(orderId) }
    : { orderNumber: orderId };

  const doc = await Order.findOne(query)
    .populate("user", "name email")
    .populate("statusHistory.changedBy", "name email")
    .lean<OrderDocLean | null>();

  if (!doc) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  const ownerId = isPopulatedUser(doc.user)
    ? doc.user._id.toString()
    : doc.user.toString();

  if (viewerRole !== "ADMIN" && ownerId !== viewerId) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  return { ok: true, order: serializeOrder(doc) };
}

export async function listAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean<{ _id: mongoose.Types.ObjectId }[]>();

    filter.$or = [
      { orderNumber: regex },
      { user: { $in: matchingUsers.map((u) => u._id) } },
    ];
  }

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(50, Number(params.limit) || 15));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name email")
      .lean<OrderDocLean[]>(),
    Order.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    orders: docs.map(serializeOrder),
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}
