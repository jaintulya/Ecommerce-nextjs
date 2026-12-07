import { ShieldCheck, Star } from "lucide-react";
import { getProductReviews } from "@/lib/services/review.service";
import ReviewFormClient from "@/components/store/ReviewFormClient";

interface ProductReviewsSectionProps {
  productId: string;
  averageRating: number;
  numReviews: number;
}

export default async function ProductReviewsSection({
  productId,
  averageRating,
  numReviews,
}: ProductReviewsSectionProps) {
  const reviews = await getProductReviews(productId);

  return (
    <section className="space-y-6 pt-8 border-t border-zinc-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
            Customer Feedback
          </span>
          <h2 className="text-xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Verified Product Reviews
          </h2>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-5 h-5 fill-amber-400" />
            <span className="text-lg font-extrabold text-zinc-950">
              {averageRating.toFixed(1)}
            </span>
          </div>
          <span className="text-zinc-300">|</span>
          <span className="text-xs font-semibold text-zinc-600">
            {numReviews} {numReviews === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      <ReviewFormClient productId={productId} />

      {reviews.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white border border-zinc-200 text-center space-y-1">
          <p className="text-sm font-semibold text-zinc-800">
            No customer reviews submitted yet
          </p>
          <p className="text-xs text-zinc-500">
            Verified buyers who receive this item can leave the first review above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                    {review.userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-950">
                        {review.userName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <time
                      dateTime={review.createdAt}
                      className="text-[11px] text-zinc-400"
                    >
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </time>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < review.rating
                          ? "fill-amber-400 text-amber-500"
                          : "text-zinc-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function ReviewsSectionFallback() {
  return (
    <div className="pt-8 border-t border-zinc-200 space-y-4 animate-pulse">
      <div className="h-6 bg-zinc-200 rounded w-56" />
      <div className="h-24 bg-zinc-100 rounded-2xl" />
      <div className="h-28 bg-zinc-100 rounded-2xl" />
    </div>
  );
}
