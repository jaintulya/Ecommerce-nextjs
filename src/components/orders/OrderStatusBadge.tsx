import { ORDER_STATUS_META } from "@/lib/order-status";
import type { OrderStatus } from "@/types/order";

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
