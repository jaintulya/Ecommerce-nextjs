"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncSessionCart } from "@/lib/stores/cart-sync";

export default function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const prevStatusRef = useRef<string>("loading");
  const lastSyncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated || status === "loading") return;

    const userId = session?.user?.id;

    if (status === "authenticated" && userId) {
      if (lastSyncedUserRef.current !== userId) {
        lastSyncedUserRef.current = userId;
        void syncSessionCart(userId);
      }
    } else if (status === "unauthenticated") {
      // Clear local cart when transitioning out of an authenticated session
      if (
        prevStatusRef.current === "authenticated" ||
        useCartStore.getState().ownerId !== null
      ) {
        useCartStore.getState().clearCart();
        useCartStore.getState().setOwnerId(null);
      }
      lastSyncedUserRef.current = null;
    }

    prevStatusRef.current = status;
  }, [status, session?.user?.id, hasHydrated]);

  return null;
}
