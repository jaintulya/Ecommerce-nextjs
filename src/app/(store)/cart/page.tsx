"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useCartActions";
import {
  calculateOrderTotals,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/pricing";
import ProductImage from "@/components/store/ProductImage";
import { persistCartToServer } from "@/lib/stores/cart-sync";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const { removeItem, increaseQuantity, decreaseQuantity, clearCart } =
    useCartActions();
  const [checkingOut, setCheckingOut] = useState(false);

  if (!hasHydrated) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12 animate-pulse space-y-6">
        <div className="h-8 bg-zinc-200 rounded w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <div className="h-28 bg-zinc-100 rounded-2xl" />
            <div className="h-28 bg-zinc-100 rounded-2xl" />
          </div>
          <div className="lg:col-span-4 h-64 bg-zinc-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totals = calculateOrderTotals(subtotal);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    if (items.length === 0 || checkingOut) return;
    setCheckingOut(true);
    try {
      if (status !== "authenticated") {
        router.push("/login?callbackUrl=/checkout");
        return;
      }
      await persistCartToServer(true);
      router.push("/checkout");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-200 gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
            Shopping Bag ({totalCount} {totalCount === 1 ? "item" : "items"})
          </span>
          <h1 className="text-3xl font-extrabold text-zinc-950 tracking-tight mt-1">
            Your Cart
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => void clearCart()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-14 rounded-3xl bg-white border border-zinc-200 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-600 mx-auto flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-zinc-950">
            Your shopping cart is empty
          </h2>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Items added as a guest are persisted in your browser and automatically merged into your account when you sign in.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition"
          >
            <span>Explore Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}::${item.variant}`}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-zinc-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/products/${item.productId}`}
                    className="relative w-20 h-20 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="object-cover"
                    />
                  </Link>

                  <div className="space-y-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-sm font-bold text-zinc-950 hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-zinc-500">
                      Variant:{" "}
                      <span className="font-mono text-zinc-700">
                        {item.variant}
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-zinc-800">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  {/* Quantity Controls */}
                  <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        void decreaseQuantity(item.productId, item.variant)
                      }
                      disabled={item.quantity <= 1}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-zinc-700 hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-xs font-bold font-mono text-zinc-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void increaseQuantity(item.productId, item.variant)
                      }
                      disabled={item.quantity >= item.stock}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-zinc-700 hover:bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-20">
                    <p className="text-sm font-extrabold text-zinc-950">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      Max {item.stock}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void removeItem(item.productId, item.variant)
                    }
                    aria-label={`Remove ${item.name}`}
                    className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4 p-6 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-5">
            <h2 className="text-base font-extrabold text-zinc-950">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs border-b border-zinc-100 pb-4">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal ({totalCount} items)</span>
                <span className="font-semibold text-zinc-900">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping Fee</span>
                <span className="font-semibold text-zinc-900">
                  {totals.shippingFee === 0 ? (
                    <span className="text-emerald-700">FREE</span>
                  ) : (
                    formatCurrency(totals.shippingFee)
                  )}
                </span>
              </div>
              {totals.shippingFee > 0 && (
                <p className="text-[11px] text-zinc-400">
                  Add{" "}
                  {formatCurrency(FREE_SHIPPING_THRESHOLD - totals.subtotal)}{" "}
                  more for complimentary shipping.
                </p>
              )}
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold text-zinc-950">Total</span>
              <span className="text-xl font-extrabold text-zinc-950">
                {formatCurrency(totals.total)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600">
              Payment Method:{" "}
              <strong className="text-zinc-900">Cash on Delivery (COD)</strong>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full py-3.5 px-6 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold transition active:scale-[0.99] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>
                {checkingOut ? "Preparing Checkout..." : "Proceed to Checkout"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/products"
              className="block text-center text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition"
            >
              ← Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
