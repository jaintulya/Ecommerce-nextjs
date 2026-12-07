import Link from "next/link";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");
  const orders = await getUserOrders(user.id);
  const reqHeaders = await headers();
  const userAgent = reqHeaders.get("user-agent") || "Browser Client";

  const activeCount = orders.filter((o) =>
    ["PENDING", "CONFIRMED", "SHIPPED"].includes(o.status)
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-zinc-200">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200 mb-3">
          <span>Route: /account</span>
          <span>•</span>
          <span className="font-mono">Dynamic User Session</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
          Account Profile
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 mt-1">
          Welcome back, <strong>{user.name}</strong>. Manage your orders, wishlist, and delivery details.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
          <span className="text-[11px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Total Orders
          </span>
          <span className="text-2xl font-extrabold text-zinc-950">
            {orders.length}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
          <span className="text-[11px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Active In Progress
          </span>
          <span className="text-2xl font-extrabold text-amber-600">
            {activeCount}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
          <span className="text-[11px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Delivered Orders
          </span>
          <span className="text-2xl font-extrabold text-emerald-700">
            {deliveredCount}
          </span>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-zinc-950">Account Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
              Full Name
            </span>
            <span className="font-semibold text-zinc-900">{user.name}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
              Email Address
            </span>
            <span className="font-semibold text-zinc-900">{user.email}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
              Account Role
            </span>
            <span className="font-mono font-bold text-zinc-900">{user.role}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
              Client Agent
            </span>
            <span className="font-mono text-zinc-700 line-clamp-1">
              {userAgent}
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition"
          >
            View My Orders →
          </Link>
          <Link
            href="/wishlist"
            className="px-4 py-2 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition"
          >
            Open Wishlist
          </Link>
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              Open Admin Panel →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
