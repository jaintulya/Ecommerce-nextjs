"use server";

import { requireActionUser } from "@/lib/auth-helpers";
import { cartSyncSchema, CartItemInput } from "@/lib/validations/cart";
import {
  mergeCartItems,
  replaceUserCart,
  getUserCart,
} from "@/lib/services/cart.service";
import type { CartItemDTO } from "@/types/order";

export async function mergeCartAfterLoginAction(
  guestItems: CartItemInput[]
): Promise<{ success: boolean; items: CartItemDTO[]; message?: string }> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return { success: false, items: [], message: auth.message };
  }

  const parsed = cartSyncSchema.safeParse({ items: guestItems });
  if (!parsed.success) {
    const current = await getUserCart(auth.user.id);
    return {
      success: false,
      items: current,
      message: "Invalid cart items provided.",
    };
  }

  try {
    const items = await mergeCartItems(auth.user.id, parsed.data.items);
    return { success: true, items };
  } catch {
    return { success: false, items: [], message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  items: CartItemInput[]
): Promise<{ success: boolean; items: CartItemDTO[]; message?: string }> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return { success: false, items: [], message: auth.message };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return {
      success: false,
      items: [],
      message: "Invalid cart item data.",
    };
  }

  try {
    const saved = await replaceUserCart(auth.user.id, parsed.data.items);
    return { success: true, items: saved };
  } catch {
    return { success: false, items: [], message: "Failed to save cart." };
  }
}
