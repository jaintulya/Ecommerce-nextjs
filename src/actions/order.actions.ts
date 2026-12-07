"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireActionUser } from "@/lib/auth-helpers";
import { shippingAddressSchema, CheckoutFormValues } from "@/lib/validations/checkout";
import { orderTransitionSchema } from "@/lib/validations/order";
import { ActionState, formatZodErrors } from "@/lib/validations/common";
import { placeOrder, transitionOrderStatus } from "@/lib/services/order.service";
import type { OrderDTO, OrderStatus } from "@/types/order";

export async function placeOrderAction(
  input: CheckoutFormValues
): Promise<ActionState<OrderDTO>> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
    };
  }

  const parsed = shippingAddressSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors = formatZodErrors(parsed.error);
    return {
      success: false,
      message: "Please check your shipping address details.",
      errors: fieldErrors,
      fieldErrors,
    };
  }

  let createdOrderId: string | null = null;
  let productSlugs: string[] = [];

  try {
    const result = await placeOrder(auth.user.id, parsed.data);
    if (!result.ok) {
      return {
        success: false,
        message: result.message,
      };
    }
    createdOrderId = result.order.id;
    productSlugs = result.order.items.map((i) => i.productSlug);
  } catch {
    return {
      success: false,
      message: "Unable to place your order right now. Please try again.",
    };
  }

  updateTag("products");
  for (const slug of productSlugs) {
    updateTag(`product-${slug}`);
    revalidatePath(`/products/${slug}`);
  }
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");

  // Always invoke redirect() outside try/catch
  redirect(`/orders/${createdOrderId}/success`);
}

export async function transitionOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionState<OrderDTO>> {
  const auth = await requireActionUser();
  if (!auth.ok) {
    return { success: false, message: auth.message };
  }

  const parsed = orderTransitionSchema.safeParse({
    orderId,
    targetStatus,
    reason,
  });

  if (!parsed.success) {
    const fieldErrors = formatZodErrors(parsed.error);
    return {
      success: false,
      message: "Invalid status update payload.",
      errors: fieldErrors,
      fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: parsed.data.targetStatus,
      actorId: auth.user.id,
      actorRole: auth.user.role,
      reason: parsed.data.reason,
    });

    if (!result.ok) {
      return {
        success: false,
        message: result.message,
      };
    }

    updateTag("products");
    for (const item of result.order.items) {
      updateTag(`product-${item.productSlug}`);
      revalidatePath(`/products/${item.productSlug}`);
    }
    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath(`/orders/${result.order.id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${result.order.id}`);

    return {
      success: true,
      message: `Order ${result.order.orderNumber} updated to ${result.order.status}.`,
      orderId: result.order.id,
      data: result.order,
    };
  } catch {
    return {
      success: false,
      message: "Unable to update order status right now. Please try again.",
    };
  }
}

export async function updateOrderStatusFormAction(
  _prevState: ActionState<OrderDTO>,
  formData: FormData
): Promise<ActionState<OrderDTO>> {
  void _prevState;
  const orderId = formData.get("orderId")?.toString() || "";
  const targetStatus = formData.get("targetStatus")?.toString() as OrderStatus;
  const reason = formData.get("reason")?.toString();

  return transitionOrderStatusAction(orderId, targetStatus, reason);
}
