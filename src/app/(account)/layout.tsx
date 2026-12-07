import { requireUser } from "@/lib/auth-helpers";
import AccountSidebarLinks from "@/components/orders/AccountSidebarLinks";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 w-full">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-zinc-200 p-5 shadow-2xs space-y-5">
          <div className="pb-4 border-b border-zinc-100">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold">
              Customer Account
            </span>
            <p className="text-sm font-bold text-zinc-950 mt-1 truncate">
              {user.name}
            </p>
            <p className="text-xs text-zinc-500 truncate">{user.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 text-[10px] font-mono font-bold">
              {user.role}
            </span>
          </div>

          <AccountSidebarLinks />
        </aside>

        <main className="flex-1 min-w-0 w-full">{children}</main>
      </div>
    </div>
  );
}
