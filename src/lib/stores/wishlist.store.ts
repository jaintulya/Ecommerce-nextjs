"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasHydrated: boolean;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  setProductIds: (ids: string[]) => void;
  clearWishlist: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,

      addItem: (productId) =>
        set((state) =>
          state.productIds.includes(productId)
            ? state
            : { productIds: [...state.productIds, productId] }
        ),

      removeItem: (productId) =>
        set((state) => ({
          productIds: state.productIds.filter((id) => id !== productId),
        })),

      toggleItem: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          set((state) => ({
            productIds: state.productIds.filter((id) => id !== productId),
          }));
          return false;
        }
        set((state) => ({
          productIds: [...state.productIds, productId],
        }));
        return true;
      },

      isWishlisted: (productId) => get().productIds.includes(productId),

      setProductIds: (productIds) =>
        set({ productIds: [...new Set(productIds)] }),

      clearWishlist: () => set({ productIds: [] }),

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "novamarket-wishlist",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
