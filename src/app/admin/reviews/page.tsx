import Link from "next/link";
import { Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAllReviewsForAdmin } from "@/lib/services/review.service";
import DeleteReviewAdminButton from "@/components/admin/DeleteReviewAdminButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdmin("/admin/reviews");
  const { reviews, total } = await listAllReviewsForAdmin(1, 50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
          Customer Reviews Moderation
        </h1>
        <p className="text-xs text-slate-600 mt-0.5">
          {total} total verified buyer reviews. Deleting a review automatically recalculates the product rating.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">No reviews yet</p>
          <p className="text-xs text-slate-500">
            Verified buyers can post reviews after their orders are marked DELIVERED.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs divide-y divide-slate-100">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-950">
                    {review.userName}
                  </span>
                  <span className="text-slate-400">on</span>
                  <Link
                    href={`/products/${review.productSlug || review.productId}`}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    {review.productName || review.productSlug}
                  </Link>
                  <div className="inline-flex items-center gap-0.5 text-amber-500 ml-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700">{review.comment}</p>
                <p className="text-[11px] text-slate-400">
                  {new Date(review.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              <DeleteReviewAdminButton reviewId={review.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
