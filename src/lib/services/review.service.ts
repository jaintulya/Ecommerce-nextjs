import "server-only";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Review, IReview } from "@/models/Review";
import { Order } from "@/models/Order";
import { Product as ProductModel } from "@/models/Product";
import { findProductDoc } from "@/lib/services/product.service";
import type { ActorRole, ReviewDTO } from "@/types/order";

interface PopulatedReviewer {
  _id: mongoose.Types.ObjectId;
  name?: string;
  image?: string;
}

interface PopulatedProductRef {
  _id: mongoose.Types.ObjectId;
  id?: string;
  name?: string;
}

type ReviewDocLean = Omit<IReview, "user" | "product" | keyof mongoose.Document> & {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId | PopulatedReviewer;
  product: mongoose.Types.ObjectId | PopulatedProductRef;
  createdAt: Date;
  updatedAt: Date;
};

function isPopulatedReviewer(
  val: mongoose.Types.ObjectId | PopulatedReviewer
): val is PopulatedReviewer {
  return typeof val === "object" && val !== null && "name" in val;
}

function isPopulatedProduct(
  val: mongoose.Types.ObjectId | PopulatedProductRef
): val is PopulatedProductRef {
  return typeof val === "object" && val !== null && "id" in val;
}

function serializeReview(doc: ReviewDocLean): ReviewDTO {
  const userObj = isPopulatedReviewer(doc.user) ? doc.user : null;
  const prodObj = isPopulatedProduct(doc.product) ? doc.product : null;

  return {
    id: doc._id.toString(),
    productId: prodObj ? prodObj._id.toString() : doc.product.toString(),
    productSlug: prodObj?.id,
    productName: prodObj?.name,
    userId: userObj ? userObj._id.toString() : doc.user.toString(),
    userName: userObj?.name || "Verified Buyer",
    userImage: userObj?.image,
    rating: doc.rating,
    comment: doc.comment,
    verifiedPurchase: true,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

export async function hasVerifiedDeliveredPurchase(
  userId: string,
  productMongoId: mongoose.Types.ObjectId
): Promise<boolean> {
  const exists = await Order.exists({
    user: userId,
    $or: [{ status: "DELIVERED" }, { deliveredAt: { $ne: null } }],
    "items.product": productMongoId,
  });
  return Boolean(exists);
}

export async function recalculateProductRating(
  productMongoId: mongoose.Types.ObjectId
): Promise<{ rating: number; numReviews: number }> {
  const [agg] = await Review.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: productMongoId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const rating = agg ? Number(agg.avgRating.toFixed(1)) : 0;
  const numReviews = agg ? agg.count : 0;

  await ProductModel.updateOne(
    { _id: productMongoId },
    { $set: { rating, numReviews } }
  );

  return { rating, numReviews };
}

export async function getProductReviews(
  productIdOrSlug: string
): Promise<ReviewDTO[]> {
  await connectToDatabase();
  const prod = await findProductDoc(productIdOrSlug, true);
  if (!prod) return [];

  const docs = await Review.find({ product: prod._id })
    .sort({ createdAt: -1 })
    .populate("user", "name image")
    .lean<ReviewDocLean[]>();

  return docs.map(serializeReview);
}

export async function getUserReviewEligibility(
  userId: string,
  productIdOrSlug: string
): Promise<{
  canReview: boolean;
  existingReview: ReviewDTO | null;
}> {
  await connectToDatabase();
  const prod = await findProductDoc(productIdOrSlug, false);
  if (!prod) {
    return { canReview: false, existingReview: null };
  }

  const [hasDelivered, existingDoc] = await Promise.all([
    hasVerifiedDeliveredPurchase(userId, prod._id),
    Review.findOne({ product: prod._id, user: userId })
      .populate("user", "name image")
      .lean<ReviewDocLean | null>(),
  ]);

  return {
    canReview: hasDelivered,
    existingReview: existingDoc ? serializeReview(existingDoc) : null,
  };
}

export async function upsertProductReview(params: {
  userId: string;
  productIdOrSlug: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; review: ReviewDTO; productSlug: string }
  | { ok: false; status: 403 | 404; message: string }
> {
  await connectToDatabase();
  const prod = await findProductDoc(params.productIdOrSlug, false);
  if (!prod) {
    return { ok: false, status: 404, message: "Product not found." };
  }

  const eligible = await hasVerifiedDeliveredPurchase(params.userId, prod._id);
  if (!eligible) {
    return {
      ok: false,
      status: 403,
      message:
        "Only customers with a delivered order containing this product can submit a review.",
    };
  }

  const saved = await Review.findOneAndUpdate(
    { product: prod._id, user: new mongoose.Types.ObjectId(params.userId) },
    {
      $set: {
        rating: params.rating,
        comment: params.comment.trim(),
      },
    },
    { upsert: true, returnDocument: "after" }
  )
    .populate("user", "name image")
    .lean<ReviewDocLean>();

  await recalculateProductRating(prod._id);

  return {
    ok: true,
    review: serializeReview(saved),
    productSlug: prod.id,
  };
}

export async function deleteProductReview(params: {
  reviewId: string;
  actorId: string;
  actorRole: ActorRole;
}): Promise<
  | { ok: true; productSlug?: string }
  | { ok: false; status: 403 | 404; message: string }
> {
  await connectToDatabase();

  if (!mongoose.isValidObjectId(params.reviewId)) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  const review = await Review.findById(params.reviewId);
  if (!review) {
    return { ok: false, status: 404, message: "Review not found." };
  }

  if (
    params.actorRole !== "ADMIN" &&
    review.user.toString() !== params.actorId
  ) {
    return {
      ok: false,
      status: 403,
      message: "You can only delete your own reviews.",
    };
  }

  const prod = await ProductModel.findById(review.product)
    .select("id")
    .lean<{ _id: mongoose.Types.ObjectId; id: string } | null>();

  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(review.product);

  return { ok: true, productSlug: prod?.id };
}

export async function listAllReviewsForAdmin(page = 1, limit = 20) {
  await connectToDatabase();
  const skip = (Math.max(1, page) - 1) * limit;

  const [docs, total] = await Promise.all([
    Review.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name image")
      .populate("product", "id name")
      .lean<ReviewDocLean[]>(),
    Review.countDocuments({}),
  ]);

  return {
    reviews: docs.map(serializeReview),
    total,
  };
}
