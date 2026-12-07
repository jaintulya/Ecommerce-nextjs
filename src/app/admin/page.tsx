import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function DashboardStatsContent() {
  const stats = await getAdminDashboardStats();
  const maxDailyRev = Math.max(
    1,
    ...stats.dailyRevenue.map((d) => Math.abs(d.revenue))
  );

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, accent: "text-slate-950" },
    { label: "Pending Action", value: stats.orders.pending, accent: "text-amber-600" },
    { label: "Confirmed / Shipped", value: stats.orders.inProgress, accent: "text-indigo-600" },
    { label: "Delivered", value: stats.orders.delivered, accent: "text-emerald-600" },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, accent: "text-rose-600" },
    { label: "Return Requests", value: stats.orders.returnRequested, accent: "text-orange-600" },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today, sub: "00:00 today → now" },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday, sub: "Previous calendar day" },
    { label: "This Week (Mon–Now)", value: stats.revenue.thisWeek, sub: "Monday 00:00 → now" },
    { label: "Last Week (Mon–Sun)", value: stats.revenue.lastWeek, sub: "Previous full week" },
    { label: "This Month", value: stats.revenue.thisMonth, sub: "Month to date" },
    { label: "All-Time Net Revenue", value: stats.revenue.total, sub: "Sales minus refunds" },
  ];

  return (
    <div className="space-y-8">
      {/* Order Statistics */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Order Pipeline Statistics
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Manage Orders →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs"
            >
              <span className="text-[11px] font-medium text-slate-500 block">
                {card.label}
              </span>
              <span className={`text-2xl font-extrabold mt-1 block ${card.accent}`}>
                {card.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue Ledger Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (COD Delivered Sales &amp; Approved Refunds)
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            Source: RevenueEntry Collection
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs"
            >
              <span className="text-xs font-semibold text-slate-500 block">
                {card.label}
              </span>
              <span
                className={`text-2xl font-extrabold mt-1 block ${
                  card.value < 0 ? "text-rose-600" : "text-slate-950"
                }`}
              >
                {formatCurrency(card.value)}
              </span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                {card.sub}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Day Chart + Catalog/Customer Totals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              7-Day Net Revenue Trend
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              SALE (+) / REFUND (-)
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {stats.dailyRevenue.map((day) => {
              const heightPct = Math.max(
                6,
                Math.round((Math.abs(day.revenue) / maxDailyRev) * 100)
              );
              const isNeg = day.revenue < 0;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[10px] font-mono text-slate-600">
                    ${Math.round(day.revenue)}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-10 rounded-t-lg transition-all ${
                        day.revenue === 0
                          ? "bg-slate-200"
                          : isNeg
                          ? "bg-rose-500"
                          : "bg-indigo-600"
                      }`}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 text-center truncate w-full">
                    {day.label.split(",")[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs font-semibold text-slate-500 block">
              Active Catalog Products
            </span>
            <span className="text-3xl font-extrabold text-slate-950 mt-1 block">
              {stats.catalog.totalProducts.toLocaleString()}
            </span>
            <Link
              href="/admin/products"
              className="inline-block mt-3 text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage Products →
            </Link>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs font-semibold text-slate-500 block">
              Registered Customers
            </span>
            <span className="text-3xl font-extrabold text-slate-950 mt-1 block">
              {stats.catalog.totalCustomers.toLocaleString()}
            </span>
            <Link
              href="/admin/users"
              className="inline-block mt-3 text-xs font-semibold text-indigo-600 hover:underline"
            >
              View Users →
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">Recent Orders</h3>
            <Link
              href="/admin/orders?status=ALL"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View All →
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Order</th>
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-4">Total</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {order.customerName || "Customer"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {order.customerEmail}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-950">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3 px-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              Low-Stock Alerts (≤ 5)
            </h3>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Inventory →
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="p-6 text-xs text-slate-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.lowStockProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="p-4 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">
                      {prod.name}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {prod.id} • {prod.brand}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                        prod.stock === 0
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {prod.stock} left
                    </span>
                    <Link
                      href={`/admin/products/${prod.id}/edit`}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="h-20 rounded-2xl bg-white border border-slate-200" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-white border border-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin("/admin");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Real-time order pipeline, Cash-on-Delivery revenue ledger, and low-stock monitoring.
          </p>
        </div>

        <Link
          href="/admin/orders?status=PENDING"
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition self-start sm:self-auto"
        >
          Review Pending Orders →
        </Link>
      </div>

      <Suspense fallback={<DashboardFallback />}>
        <DashboardStatsContent />
      </Suspense>
    </div>
  );
}
