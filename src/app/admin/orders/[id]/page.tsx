import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { ORDER_STATUS_META } from "@/lib/order-status";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderActionPanel from "@/components/orders/OrderActionPanel";
import ProductImage from "@/components/store/ProductImage";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await requireAdmin(`/admin/orders/${id}`);
  if (!auth.authorized) {
    notFound();
  }

  const result = await getOrderByIdForViewer(id, auth.user.id, "ADMIN");
  if (!result.ok) {
    notFound();
  }

  const { order } = result;
  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-slate-500 hover:text-slate-950 transition"
          >
            ← Back to Orders Queue
          </Link>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <h1 className="text-2xl font-extrabold text-slate-950 font-mono">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {statusMeta.description} • Customer:{" "}
            <strong className="text-slate-800">{order.customerName}</strong> (
            {order.customerEmail})
          </p>
        </div>
      </div>

      {/* Controlled Admin Status Transition Controls */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Allowed Status Transitions (State Machine Enforced)
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            Current: {order.status}
          </span>
        </div>

        <OrderActionPanel
          orderId={order.id}
          currentStatus={order.status}
          actorRole="ADMIN"
          deliveredAt={order.deliveredAt}
        />

        {[
          "CANCELLED",
          "REJECTED",
          "RETURNED",
          "RETURN_REJECTED",
          "DELIVERED",
        ].includes(order.status) && (
          <p className="text-xs text-slate-500">
            {order.status === "DELIVERED"
              ? "Order delivered. Customer may request a return within 7 days of delivery."
              : "Terminal order status reached. No further administrator transitions available."}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-950 pb-3 border-b border-slate-100">
            Ordered Items ({order.items.length})
          </h2>

          <div className="space-y-4">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 last:border-none last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="text-xs font-bold text-slate-950 hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-slate-500">
                      {item.variant} • Qty: {item.quantity} ×{" "}
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-slate-950 shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-950 pb-2 border-b border-slate-100">
              Payment &amp; Totals ({order.paymentMethod})
            </h2>
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee</span>
              <span>
                {order.shippingFee === 0
                  ? "FREE"
                  : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1.5 text-xs">
            <h2 className="text-sm font-bold text-slate-950 pb-2 border-b border-slate-100 mb-2">
              Customer &amp; Shipping Details
            </h2>
            <p className="font-bold text-slate-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-slate-600">{order.customerEmail}</p>
            <p className="text-slate-600 pt-1">
              {order.shippingAddress.addressLine}
            </p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="font-mono text-slate-600 pt-1">
              {order.shippingAddress.phone}
            </p>
          </div>
        </div>
      </div>

      {/* Full Audit Status Timeline */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-950">Status History</h2>
        <ol className="relative border-l-2 border-slate-200 ml-3 space-y-5">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx} className="ml-5">
              <span className="absolute -left-[9px] w-4 h-4 rounded-full bg-indigo-600 border-2 border-white" />
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={entry.status} />
                <span className="text-[11px] font-mono text-slate-400">
                  {new Date(entry.changedAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <span className="text-[11px] text-slate-500">
                  by {entry.changedByName || entry.role} ({entry.role})
                </span>
              </div>
              {entry.note && (
                <p className="text-xs text-slate-600 mt-1 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 inline-block">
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
