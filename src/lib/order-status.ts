import type { ActorRole, OrderStatus } from "@/types/order";

export const RETURN_WINDOW_DAYS = 7;
export const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export interface StatusTransitionRule {
  to: OrderStatus;
  allowedRoles: ActorRole[];
  requiresReason: boolean;
  label: string;
  confirmText: string;
  tone: "primary" | "success" | "danger" | "warning";
}

/**
 * Single authoritative Order Status State Machine shared between
 * server validation and UI action buttons.
 */
export const ORDER_TRANSITION_MAP: Record<OrderStatus, StatusTransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      confirmText: "Confirm this order and prepare for fulfillment?",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      confirmText: "Reject this order? Product stock will be restored.",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      confirmText: "Cancel this order? Product stock will be restored.",
      tone: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
      confirmText: "Mark this order as handed over to courier?",
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      confirmText: "Reject this confirmed order? Product stock will be restored.",
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      confirmText: "Cancel this order? Product stock will be restored.",
      tone: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
      confirmText: "Confirm delivery? This records Cash on Delivery revenue.",
      tone: "success",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
      confirmText: "Submit a return request for this delivered order?",
      tone: "warning",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
      confirmText: "Approve return? Stock will be restored and a refund entry will be recorded.",
      tone: "warning",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      confirmText: "Reject this customer return request?",
      tone: "danger",
    },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORING_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending",
    description: "Order placed, waiting for admin confirmation.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Order accepted and being prepared for dispatch.",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SHIPPED: {
    label: "Shipped",
    description: "Handed over to courier for delivery.",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  DELIVERED: {
    label: "Delivered",
    description: "Delivered to customer (Cash on Delivery collected).",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "Cancelled before shipment.",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
  },
  REJECTED: {
    label: "Rejected",
    description: "Rejected by administrator.",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    description: "Customer requested a return; awaiting admin review.",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    description: "Return approved; item received and refunded.",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    description: "Return request was declined by administrator.",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate =
    deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const elapsed = now.getTime() - deliveredDate.getTime();
  return elapsed >= 0 && elapsed <= RETURN_WINDOW_MS;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): StatusTransitionRule[] {
  const candidates = ORDER_TRANSITION_MAP[currentStatus] ?? [];
  return candidates.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt, now);
    }
    return true;
  });
}

export function validateTransition(params: {
  currentStatus: OrderStatus;
  targetStatus: OrderStatus;
  role: ActorRole;
  reason?: string;
  deliveredAt?: Date | string | null;
  now?: Date;
}): { valid: true; rule: StatusTransitionRule } | { valid: false; message: string } {
  const { currentStatus, targetStatus, role, reason, deliveredAt, now } = params;

  if (TERMINAL_STATUSES.has(currentStatus)) {
    return {
      valid: false,
      message: `Order is already in terminal status '${currentStatus}' and cannot be changed.`,
    };
  }

  const rule = (ORDER_TRANSITION_MAP[currentStatus] ?? []).find(
    (r) => r.to === targetStatus
  );

  if (!rule) {
    return {
      valid: false,
      message: `Invalid status transition from '${currentStatus}' to '${targetStatus}'.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      valid: false,
      message: `Role '${role}' is not permitted to change status from '${currentStatus}' to '${targetStatus}'.`,
    };
  }

  if (targetStatus === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt, now)) {
    return {
      valid: false,
      message: `Return window has expired. Returns are only allowed within ${RETURN_WINDOW_DAYS} days of delivery.`,
    };
  }

  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      valid: false,
      message: "A brief reason (at least 3 characters) is required for this status change.",
    };
  }

  return { valid: true, rule };
}
