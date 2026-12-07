"use client";

import { useSession } from "next-auth/react";
import { useCartStore, CartItem } from "@/lib/stores/cart.store";
import { persistCartToServer } from "@/lib/stores/cart-sync";

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const addItem = async (
    item: Omit<CartItem, "quantity"> & { quantity?: number }
  ) => {
    useCartStore.getState().addItem(item);
    await persistCartToServer(isAuthenticated);
  };

  const removeItem = async (productId: string, variant?: string) => {
    useCartStore.getState().removeItem(productId, variant);
    await persistCartToServer(isAuthenticated);
  };

  const increaseQuantity = async (productId: string, variant?: string) => {
    useCartStore.getState().increaseQuantity(productId, variant);
    await persistCartToServer(isAuthenticated);
  };

  const decreaseQuantity = async (productId: string, variant?: string) => {
    useCartStore.getState().decreaseQuantity(productId, variant);
    await persistCartToServer(isAuthenticated);
  };

  const clearCart = async () => {
    useCartStore.getState().clearCart();
    await persistCartToServer(isAuthenticated);
  };

  return {
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
