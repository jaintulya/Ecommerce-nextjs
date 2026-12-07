"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireActionUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review";
import { ActionState, formatZodErrors } from "@/lib/validations/common";
import {
  deleteProductReview,
  upsertProductReview,
} from "@/lib/services/review.service";
import type { ReviewDTO } from "@/types/order";

export async function upsertReviewAction(input: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<ActionState<ReviewDTO>> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return { success: false, message: auth.message };
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = formatZodErrors(parsed.error);
    return {
      success: false,
      message: "Please check your rating and review comment.",
      errors: fieldErrors,
      fieldErrors,
    };
  }

  try {
    const result = await upsertProductReview({
      userId: auth.user.id,
      productIdOrSlug: parsed.data.productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    updateTag("products");
    updateTag(`product-${result.productSlug}`);
    revalidatePath(`/products/${result.productSlug}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Your verified buyer review has been saved.",
      data: result.review,
    };
  } catch {
    return {
      success: false,
      message: "Unable to save review right now. Please try again.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionState> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return { success: false, message: auth.message };
  }

  try {
    const result = await deleteProductReview({
      reviewId,
      actorId: auth.user.id,
      actorRole: auth.user.role,
    });

    if (!result.ok) {
      return { success: false, message: result.message };
    }

    updateTag("products");
    if (result.productSlug) {
      updateTag(`product-${result.productSlug}`);
      revalidatePath(`/products/${result.productSlug}`);
    }
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Review deleted successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to delete review right now. Please try again.",
    };
  }
}
