import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  AdminSidebarNav,
  AdminLogoutButton,
  StorefrontLink,
} from "@/components/admin/AdminShellControls";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authResult = await requireAdmin("/admin");

  if (!authResult.authorized) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-rose-200 shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-rose-100 text-rose-800 font-mono text-[11px] font-bold">
              403 • ACCESS DENIED
            </span>
            <h1 className="text-2xl font-extrabold text-slate-950">
              Administrator Access Required
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are currently signed in as{" "}
              <strong className="text-slate-900">{authResult.user.email}</strong>{" "}
              with role <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">{authResult.user.role}</code>. Only accounts with the <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">ADMIN</code> role can access the Admin Panel.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              Return to Storefront
            </Link>
            <Link
              href="/orders"
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col lg:flex-row">
      {/* Distinct Dark Slate Admin Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-slate-950 text-white flex flex-col justify-between p-5 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold">
                NovaMarket Admin
              </span>
            </div>
            <h2 className="text-base font-extrabold tracking-tight mt-1">
              Operations Console
            </h2>
          </div>

          <AdminSidebarNav />
        </div>

        <div className="hidden lg:block pt-6 mt-6 border-t border-slate-800 space-y-2 text-xs">
          <p className="text-slate-400 text-[11px] truncate">
            Signed in as{" "}
            <strong className="text-white block truncate">
              {authResult.user.email}
            </strong>
          </p>
          <span className="inline-block px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-500/30">
            ROLE: {authResult.user.role}
          </span>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-900 text-white">
              Admin Workspace
            </span>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Live MongoDB Inventory, Orders &amp; Revenue Ledger
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/products/new"
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shadow-xs"
            >
              + New Product
            </Link>
            <StorefrontLink />
            <AdminLogoutButton />
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
