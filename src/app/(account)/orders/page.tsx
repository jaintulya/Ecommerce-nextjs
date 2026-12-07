import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const FILTER_TABS = [
  { key: "all", label: "All Orders", href: "/orders" },
  { key: "active", label: "Active", href: "/orders?filter=active" },
  { key: "delivered", label: "Delivered", href: "/orders?filter=delivered" },
  { key: "cancelled", label: "Cancelled", href: "/orders?filter=cancelled" },
  { key: "returns", label: "Returns", href: "/orders?filter=returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireUser("/orders");
  const { filter = "all" } = await searchParams;
  const orders = await getUserOrders(user.id, filter === "all" ? undefined : filter);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
            Order History
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 mt-1">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-1">
            Track deliveries, cancel pending orders, or request returns within 7 days of delivery.
          </p>
        </div>

        <Link
          href="/products"
          className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition shrink-0 self-start sm:self-auto"
        >
          Continue Shopping →
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key || (!filter && tab.key === "all");
          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                active
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-zinc-200 text-center space-y-3">
          <p className="text-base font-bold text-zinc-900">
            No orders found in this view
          </p>
          <p className="text-xs text-zinc-500">
            Browse our catalog to place your first Cash on Delivery order.
          </p>
          <Link
            href="/products"
            className="inline-block px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-semibold"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );
            return (
              <div
                key={order.id}
                className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-zinc-300 transition"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-zinc-950">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-zinc-500">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      dateStyle: "medium",
                    })}{" "}
                    • {itemCount} {itemCount === 1 ? "item" : "items"} •{" "}
                    {order.paymentMethod}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-zinc-400 block">
                      Total
                    </span>
                    <span className="text-base font-extrabold text-zinc-950">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition"
                  >
                    View Order →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
