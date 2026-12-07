"use client";

import { useSession } from "next-auth/react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { persistWishlistToServer } from "@/lib/stores/cart-sync";

export function useWishlistActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const toggleWishlist = async (productId: string) => {
    const added = useWishlistStore.getState().toggleItem(productId);
    await persistWishlistToServer(isAuthenticated);
    return added;
  };

  const removeWishlistItem = async (productId: string) => {
    useWishlistStore.getState().removeItem(productId);
    await persistWishlistToServer(isAuthenticated);
  };

  return {
    toggleWishlist,
    removeWishlistItem,
  };
}
