import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForViewer } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import ClearCartOnSuccess from "@/components/orders/ClearCartOnSuccess";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const result = await getOrderByIdForViewer(id, user.id, user.role);

  if (!result.ok) {
    notFound();
  }

  const { order } = result;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <ClearCartOnSuccess />

      <div className="p-8 rounded-3xl bg-white border border-emerald-200 shadow-xs text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
            Order Confirmed in Queue
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">
            Thank you for your order!
          </h1>
          <p className="text-xs text-zinc-600 mt-1">
            Order Number:{" "}
            <strong className="font-mono text-zinc-950">
              {order.orderNumber}
            </strong>
          </p>
        </div>
        <div className="flex justify-center">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <h2 className="text-sm font-bold text-zinc-950">Order Items</h2>
          <span className="text-xs text-zinc-500">
            Payment: <strong>{order.paymentMethod}</strong>
          </span>
        </div>

        <div className="space-y-3">
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs pb-3 border-b border-zinc-100 last:border-none"
            >
              <div>
                <p className="font-bold text-zinc-900">{item.name}</p>
                <p className="text-zinc-500">
                  {item.variant} × {item.quantity} @ {formatCurrency(item.price)}
                </p>
              </div>
              <span className="font-bold text-zinc-950">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Shipping Address
            </span>
            <p className="font-bold text-zinc-900">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-zinc-600">{order.shippingAddress.addressLine}</p>
            <p className="text-zinc-600">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-zinc-600 font-mono">
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Totals
            </span>
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "FREE"
                  : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-zinc-950 text-sm pt-2 border-t border-zinc-200">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <Link
            href="/products"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold text-center transition"
          >
            Continue Shopping
          </Link>
          <Link
            href={`/orders/${order.id}`}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold text-center transition"
          >
            View Order Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
