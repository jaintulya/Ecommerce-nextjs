import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { ORDER_STATUS_META, isWithinReturnWindow, RETURN_WINDOW_DAYS } from "@/lib/order-status";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderActionPanel from "@/components/orders/OrderActionPanel";
import ProductImage from "@/components/store/ProductImage";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const result = await getOrderByIdForViewer(id, user.id, user.role);

  if (!result.ok) {
    notFound();
  }

  const { order } = result;
  const statusMeta = ORDER_STATUS_META[order.status];
  const returnEligible =
    order.status === "DELIVERED" && isWithinReturnWindow(order.deliveredAt);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 transition"
          >
            ← Back to My Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <h1 className="text-2xl font-extrabold text-zinc-950 font-mono">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            {statusMeta.description} • Placed{" "}
            {new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
      </div>

      {/* Customer Allowed Actions (Cancel / Request Return) */}
      {(["PENDING", "CONFIRMED"].includes(order.status) || returnEligible) && (
        <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Order Actions
            </h2>
            {order.status === "DELIVERED" && (
              <span className="text-[11px] text-zinc-500">
                Eligible for return within {RETURN_WINDOW_DAYS} days of delivery
              </span>
            )}
          </div>
          <OrderActionPanel
            orderId={order.id}
            currentStatus={order.status}
            actorRole="USER"
            deliveredAt={order.deliveredAt}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items List */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-zinc-950 pb-3 border-b border-zinc-100">
            Items ({order.items.length})
          </h2>
          <div className="space-y-4">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-100 last:border-none last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="relative w-16 h-16 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="text-xs font-bold text-zinc-950 hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {item.variant} • Qty: {item.quantity} ×{" "}
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-extrabold text-zinc-950 shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & Shipping Address */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-3 text-xs">
            <h2 className="text-sm font-bold text-zinc-950 pb-2 border-b border-zinc-100">
              Payment Summary ({order.paymentMethod})
            </h2>
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping Fee</span>
              <span>
                {order.shippingFee === 0
                  ? "FREE"
                  : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-zinc-950 pt-2 border-t border-zinc-100">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-1.5 text-xs">
            <h2 className="text-sm font-bold text-zinc-950 pb-2 border-b border-zinc-100 mb-2">
              Shipping Address
            </h2>
            <p className="font-bold text-zinc-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-zinc-600">{order.shippingAddress.addressLine}</p>
            <p className="text-zinc-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="font-mono text-zinc-600 pt-1">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-950">
          Order Status Timeline
        </h2>
        <ol className="relative border-l-2 border-zinc-200 ml-3 space-y-5">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx} className="ml-5">
              <span className="absolute -left-[9px] w-4 h-4 rounded-full bg-zinc-950 border-2 border-white" />
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={entry.status} />
                <span className="text-[11px] font-mono text-zinc-400">
                  {new Date(entry.changedAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <span className="text-[11px] text-zinc-500">
                  by {entry.changedByName || entry.role} ({entry.role})
                </span>
              </div>
              {entry.note && (
                <p className="text-xs text-zinc-600 mt-1 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200 inline-block">
                  Note: {entry.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
