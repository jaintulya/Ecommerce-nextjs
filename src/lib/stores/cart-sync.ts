"use client";

import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { CartItemDTO } from "@/types/order";

let activeSyncPromise: Promise<void> | null = null;
let activeSyncUserId: string | null = null;

function toPayload(items: CartItemDTO[]) {
  return items.map((i) => ({
    productId: i.productId,
    variant: i.variant,
    quantity: i.quantity,
  }));
}

/**
 * Synchronizes the local Zustand cart & wishlist with MongoDB for an authenticated user.
 * - If the local cart belonged to a guest (`ownerId === null`), merges guest items into DB.
 * - Otherwise fetches the authoritative DB cart without double-merging.
 */
export async function syncSessionCart(userId: string): Promise<void> {
  if (!userId) return;
  if (activeSyncPromise && activeSyncUserId === userId) {
    return activeSyncPromise;
  }

  activeSyncUserId = userId;
  activeSyncPromise = (async () => {
    try {
      const state = useCartStore.getState();

      if (state.ownerId === null) {
        const res = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "merge",
            items: toPayload(state.items),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItemDTO[] };
          useCartStore.getState().setItems(data.items || []);
          useCartStore.getState().setOwnerId(userId);
        }
      } else if (state.ownerId !== userId) {
        const res = await fetch("/api/cart", { method: "GET" });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItemDTO[] };
          useCartStore.getState().setItems(data.items || []);
          useCartStore.getState().setOwnerId(userId);
        }
      } else {
        const res = await fetch("/api/cart", { method: "GET" });
        if (res.ok) {
          const data = (await res.json()) as { items: CartItemDTO[] };
          useCartStore.getState().setItems(data.items || []);
        }
      }

      // Sync wishlist (union of local + DB)
      const wlState = useWishlistStore.getState();
      const getWlRes = await fetch("/api/wishlist", { method: "GET" });
      if (getWlRes.ok) {
        const dbData = (await getWlRes.json()) as { productIds?: string[] };
        const mergedIds = [
          ...new Set([...(dbData.productIds ?? []), ...wlState.productIds]),
        ];
        if (mergedIds.length > (dbData.productIds?.length ?? 0)) {
          await fetch("/api/wishlist", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productIds: mergedIds }),
          });
        }
        useWishlistStore.getState().setProductIds(mergedIds);
      }
    } catch (err) {
      console.error("Session cart sync failed:", err);
    } finally {
      activeSyncPromise = null;
      activeSyncUserId = null;
    }
  })();

  return activeSyncPromise;
}

/**
 * Persists the current Zustand cart to MongoDB when a user is authenticated.
 */
export async function persistCartToServer(
  isAuthenticated: boolean
): Promise<void> {
  if (!isAuthenticated) return;
  try {
    const items = useCartStore.getState().items;
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: toPayload(items),
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { items: CartItemDTO[] };
      useCartStore.getState().setItems(data.items || []);
    }
  } catch (err) {
    console.error("Failed to save cart to database:", err);
  }
}

export async function persistWishlistToServer(
  isAuthenticated: boolean
): Promise<void> {
  if (!isAuthenticated) return;
  try {
    const productIds = useWishlistStore.getState().productIds;
    await fetch("/api/wishlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds }),
    });
  } catch (err) {
    console.error("Failed to save wishlist to database:", err);
  }
}
