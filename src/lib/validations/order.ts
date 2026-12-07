import { z } from "zod";

export const ORDER_STATUS_VALUES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const orderTransitionSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  targetStatus: z.enum(ORDER_STATUS_VALUES, {
    message: "Invalid target order status",
  }),
  reason: z.string().trim().max(500, "Reason cannot exceed 500 characters").optional(),
});

export type OrderTransitionInput = z.infer<typeof orderTransitionSchema>;
