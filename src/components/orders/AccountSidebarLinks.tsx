"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Heart, User, ShoppingCart } from "lucide-react";

const ACCOUNT_LINKS = [
  { href: "/orders", label: "My Orders", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account", label: "Profile", icon: User },
  { href: "/checkout", label: "Checkout", icon: ShoppingCart },
];

export default function AccountSidebarLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account Navigation" className="space-y-1">
      {ACCOUNT_LINKS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/orders"
            ? pathname === "/orders" || pathname.startsWith("/orders/")
            : pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
              active
                ? "bg-zinc-950 text-white shadow-xs"
                : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
