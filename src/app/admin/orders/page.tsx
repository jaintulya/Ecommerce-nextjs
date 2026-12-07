import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAdminOrders } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await requireAdmin("/admin/orders");
  const sp = await searchParams;
  // Opens on PENDING orders by default per spec G3
  const status = sp.status || "PENDING";
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const data = await listAdminOrders({
    status,
    search,
    page,
    limit: 15,
  });

  const buildUrl = (updates: Record<string, string | null>) => {
    const q = new URLSearchParams();
    q.set("status", updates.status ?? status);
    const nextSearch = updates.search !== undefined ? updates.search : search;
    if (nextSearch) q.set("search", nextSearch);
    const nextPage = updates.page ?? String(page);
    if (nextPage !== "1") q.set("page", nextPage);
    return `/admin/orders?${q.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Order Management
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Verify pending orders, manage courier handovers, and process customer return requests.
          </p>
        </div>

        <form action="/admin/orders" method="GET" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <label htmlFor="admin-order-search" className="sr-only">
            Search orders by order number or customer email
          </label>
          <input
            id="admin-order-search"
            name="search"
            type="text"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:border-indigo-600 w-56 sm:w-64"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildUrl({ status: tab.key, page: "1" })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {data.orders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">
              No {status === "ALL" ? "" : status.toLowerCase().replace("_", " ")} orders found
            </p>
            <p className="text-xs text-slate-500">
              Switch to &quot;All&quot; or adjust your search filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-4">Order Number</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map((order) => {
                  const itemCount = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0
                  );
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-950">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {order.customerName || "Customer"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {order.customerEmail}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          dateStyle: "medium",
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {itemCount} {itemCount === 1 ? "unit" : "units"}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-950">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages} (
            {data.pagination.total} orders)
          </span>
          <div className="flex gap-2">
            {data.pagination.hasPrevPage && (
              <Link
                href={buildUrl({ page: String(data.pagination.page - 1) })}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 font-semibold"
              >
                ← Previous
              </Link>
            )}
            {data.pagination.hasNextPage && (
              <Link
                href={buildUrl({ page: String(data.pagination.page + 1) })}
                className="px-3.5 py-1.5 rounded-lg bg-slate-950 text-white font-semibold"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
