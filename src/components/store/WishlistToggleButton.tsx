"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useWishlistActions } from "@/hooks/useWishlistActions";

interface WishlistToggleButtonProps {
  productId: string;
  productName?: string;
  variant?: "icon" | "button";
}

export default function WishlistToggleButton({
  productId,
  productName,
  variant = "icon",
}: WishlistToggleButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const isSaved = useWishlistStore((s) =>
    s.hasHydrated ? s.productIds.includes(productId) : false
  );
  const { toggleWishlist } = useWishlistActions();

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(productId);
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isSaved}
        disabled={!hasHydrated}
        className={`w-full py-3 px-4 rounded-2xl text-xs font-semibold border transition flex items-center justify-center gap-2 cursor-pointer ${
          isSaved
            ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
            : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
        }`}
      >
        <Heart
          className={`w-4 h-4 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`}
        />
        <span>{isSaved ? "Saved in Wishlist" : "Add to Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={
        isSaved
          ? `Remove ${productName || "item"} from wishlist`
          : `Save ${productName || "item"} to wishlist`
      }
      aria-pressed={isSaved}
      disabled={!hasHydrated}
      className={`p-2 rounded-full border transition cursor-pointer shadow-xs ${
        isSaved
          ? "bg-rose-50 border-rose-200 text-rose-600"
          : "bg-white/95 border-zinc-200 text-zinc-500 hover:text-rose-600 hover:border-rose-200"
      }`}
    >
      <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-rose-600" : ""}`} />
    </button>
  );
}
