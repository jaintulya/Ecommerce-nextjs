"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Star, ShieldCheck, Trash2 } from "lucide-react";
import { reviewSchema, ReviewFormValues } from "@/lib/validations/review";
import {
  deleteReviewAction,
  upsertReviewAction,
} from "@/actions/review.actions";
import type { ReviewDTO } from "@/types/order";

interface ReviewFormClientProps {
  productId: string;
}

export default function ReviewFormClient({ productId }: ReviewFormClientProps) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isPending, startTransition] = useTransition();
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [existingReview, setExistingReview] = useState<ReviewDTO | null>(null);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      productId,
      rating: 5,
      comment: "",
    },
  });

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    let cancelled = false;
    fetch(`/api/products/${encodeURIComponent(productId)}/reviews?eligibility=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            eligibility?: {
              canReview: boolean;
              existingReview: ReviewDTO | null;
            };
          } | null
        ) => {
          if (cancelled || !data?.eligibility) return;
          setCanReview(data.eligibility.canReview);
          setExistingReview(data.eligibility.existingReview);
          if (data.eligibility.existingReview) {
            setSelectedRating(data.eligibility.existingReview.rating);
            reset({
              productId,
              rating: data.eligibility.existingReview.rating,
              comment: data.eligibility.existingReview.comment,
            });
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setEligibilityLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, status, reset]);

  const onSubmit = (values: ReviewFormValues) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await upsertReviewAction(values);
      if (!res.success) {
        setFeedback({
          type: "error",
          text: res.message || "Could not submit review.",
        });
        return;
      }
      if (res.data) {
        setExistingReview(res.data);
      }
      setFeedback({
        type: "success",
        text: res.message || "Review published!",
      });
      router.refresh();
    });
  };

  const handleDelete = () => {
    if (!existingReview) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(existingReview.id);
      if (!res.success) {
        setFeedback({
          type: "error",
          text: res.message || "Could not delete review.",
        });
        return;
      }
      setExistingReview(null);
      setSelectedRating(5);
      reset({ productId, rating: 5, comment: "" });
      setFeedback({
        type: "success",
        text: res.message || "Review removed.",
      });
      router.refresh();
    });
  };

  if (status === "loading" || eligibilityLoading) {
    return (
      <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 animate-pulse">
        <div className="h-4 bg-zinc-200 rounded w-48" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-600">
          <p className="font-semibold text-zinc-900">Purchased this product?</p>
          <p className="mt-0.5">
            Sign in with your account to verify delivery and write a customer review.
          </p>
        </div>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
          className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold shrink-0 transition"
        >
          Sign In to Review
        </Link>
      </div>
    );
  }

  if (!canReview) {
    return (
      <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-zinc-800">Verified Buyer Reviews Only</p>
          <p className="mt-0.5">
            Only customers with a <strong>DELIVERED</strong> order containing this item can write or edit a review.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Purchase Eligible</span>
          </div>
          <h4 className="text-sm font-bold text-zinc-950">
            {existingReview ? "Update Your Review" : "Write a Customer Review"}
          </h4>
        </div>

        {existingReview && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Review</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`p-3 rounded-xl text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <input type="hidden" {...register("productId")} />

        <div className="space-y-1.5">
          <span className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
            Your Rating <span className="text-rose-500">*</span>
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setSelectedRating(star);
                  setValue("rating", star, { shouldValidate: true });
                }}
                aria-label={`Rate ${star} out of 5 stars`}
                className="p-1 rounded-lg hover:bg-zinc-100 transition cursor-pointer"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= selectedRating
                      ? "fill-amber-400 text-amber-500"
                      : "text-zinc-300"
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-mono text-zinc-600">
              {selectedRating} / 5
            </span>
          </div>
          {errors.rating && (
            <p role="alert" className="text-xs text-rose-600 font-medium">
              {errors.rating.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="review-comment"
            className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
          >
            Review Comment <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="review-comment"
            rows={3}
            placeholder="Share your experience with build quality, performance, and everyday use..."
            aria-invalid={!!errors.comment}
            aria-describedby={errors.comment ? "review-comment-error" : undefined}
            {...register("comment")}
            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none resize-none ${
              errors.comment
                ? "border-rose-400 bg-rose-50/30"
                : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
            }`}
          />
          {errors.comment && (
            <p
              id="review-comment-error"
              role="alert"
              className="text-xs text-rose-600 font-medium"
            >
              {errors.comment.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
        >
          {isPending
            ? "Saving Review..."
            : existingReview
            ? "Update Review"
            : "Publish Review"}
        </button>
      </form>
    </div>
  );
}
