"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  Package,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function NavLinks() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
      {NAV_LINKS.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
              active
                ? "bg-zinc-950 text-white shadow-xs"
                : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CartBadgeLink() {
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const pathname = usePathname();

  const totalCount = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart${hasHydrated ? `, ${totalCount} items` : ""}`}
      className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition ${
        pathname === "/cart"
          ? "bg-zinc-950 text-white"
          : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
      }`}
    >
      <ShoppingBag className="w-4 h-4" />
      <span className="hidden sm:inline">Cart</span>
      {hasHydrated && totalCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
          {totalCount}
        </span>
      )}
    </Link>
  );
}

export function WishlistBadgeLink() {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const count = useWishlistStore((s) => s.productIds.length);
  const pathname = usePathname();

  return (
    <Link
      href="/wishlist"
      aria-label={`Wishlist${hasHydrated ? `, ${count} items` : ""}`}
      title="Wishlist"
      className={`relative p-2 rounded-full transition ${
        pathname === "/wishlist"
          ? "bg-zinc-950 text-white"
          : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
      }`}
    >
      <Heart className="w-4 h-4" />
      {hasHydrated && count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </Link>
  );
}

export function UserNavMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    useCartStore.getState().clearCart();
    useCartStore.getState().setOwnerId(null);
    await signOut({ callbackUrl: "/" });
  };

  if (status === "loading") {
    return (
      <div className="h-8 w-24 rounded-full bg-zinc-100 animate-pulse" />
    );
  }

  if (!session?.user) {
    return (
      <div className="hidden sm:flex items-center gap-2">
        <Link
          href="/login"
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="px-4 py-1.5 rounded-full text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition shadow-xs"
        >
          Register
        </Link>
      </div>
    );
  }

  const isAdmin = session.user.role === "ADMIN";

  return (
    <div ref={menuRef} className="relative flex items-center gap-2">
      {isAdmin && (
        <Link
          href="/admin"
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shadow-xs"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Admin Panel</span>
        </Link>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-semibold transition cursor-pointer"
      >
        <User className="w-3.5 h-3.5 text-zinc-600" />
        <span className="max-w-24 truncate hidden sm:inline">
          {session.user.name || "Account"}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white border border-zinc-200 shadow-lg py-2 z-50"
        >
          <div className="px-4 py-2 border-b border-zinc-100">
            <p className="text-xs font-bold text-zinc-950 truncate">
              {session.user.name}
            </p>
            <p className="text-[11px] text-zinc-500 truncate">
              {session.user.email}
            </p>
            <span
              className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isAdmin
                  ? "bg-slate-900 text-white"
                  : "bg-zinc-100 text-zinc-700"
              }`}
            >
              {session.user.role}
            </span>
          </div>

          <div className="py-1">
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 transition"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Admin Panel</span>
              </Link>
            )}
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition"
            >
              <Package className="w-4 h-4 text-zinc-500" />
              <span>My Orders</span>
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition"
            >
              <Heart className="w-4 h-4 text-zinc-500" />
              <span>Wishlist</span>
            </Link>
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition"
            >
              <User className="w-4 h-4 text-zinc-500" />
              <span>Account Profile</span>
            </Link>
          </div>

          <div className="pt-1 border-t border-zinc-100">
            <button
              type="button"
              onClick={handleLogout}
              role="menuitem"
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileNavMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full bg-white border-b border-zinc-200 shadow-lg px-6 py-4 space-y-3 z-50">
          <div className="flex flex-wrap gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  isActive(link.href)
                    ? "bg-zinc-950 text-white"
                    : "bg-zinc-100 text-zinc-700"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center gap-2">
            {!session?.user ? (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-800"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs font-semibold"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/orders"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 text-xs font-semibold text-zinc-800"
                >
                  My Orders
                </Link>
                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 text-xs font-semibold text-zinc-800"
                >
                  Profile
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    Admin Panel
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
