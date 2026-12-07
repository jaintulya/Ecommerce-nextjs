"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types/order";

export type CartItem = CartItemDTO;

interface CartState {
  items: CartItem[];
  ownerId: string | null;
  hasHydrated: boolean;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
  setOwnerId: (ownerId: string | null) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

const DEFAULT_VARIANT = "Standard Edition";

function matchesItem(item: CartItem, productId: string, variant?: string) {
  return (
    item.productId === productId &&
    item.variant === (variant || DEFAULT_VARIANT)
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      ownerId: null,
      hasHydrated: false,

      addItem: (incoming) =>
        set((state) => {
          const variant = incoming.variant || DEFAULT_VARIANT;
          const maxStock = Math.max(0, incoming.stock);
          if (maxStock <= 0) return state;

          const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex((i) =>
            matchesItem(i, incoming.productId, variant)
          );

          if (existingIndex !== -1) {
            const nextItems = [...state.items];
            const existing = nextItems[existingIndex];
            const nextQty = Math.min(existing.quantity + qtyToAdd, maxStock);
            nextItems[existingIndex] = {
              ...existing,
              price: incoming.price,
              name: incoming.name,
              image: incoming.image,
              stock: maxStock,
              quantity: nextQty,
            };
            return { items: nextItems };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant,
                stock: maxStock,
                quantity: Math.min(qtyToAdd, maxStock),
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !matchesItem(i, productId, variant)
          ),
        })),

      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            matchesItem(i, productId, variant)
              ? { ...i, quantity: Math.min(i.quantity + 1, Math.max(1, i.stock)) }
              : i
          ),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            matchesItem(i, productId, variant)
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),

      setOwnerId: (ownerId) => set({ ownerId }),

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "novamarket-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        ownerId: state.ownerId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
