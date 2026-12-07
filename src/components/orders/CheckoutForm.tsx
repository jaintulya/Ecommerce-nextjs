"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Truck, ShieldCheck } from "lucide-react";
import {
  shippingAddressSchema,
  CheckoutFormValues,
} from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";
import { calculateOrderTotals, formatCurrency } from "@/lib/pricing";
import type { CartItemDTO } from "@/types/order";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncSessionCart } from "@/lib/stores/cart-sync";
import ProductImage from "@/components/store/ProductImage";

interface CheckoutFormProps {
  userId: string;
  userName: string;
  initialItems: CartItemDTO[];
}

export default function CheckoutForm({
  userId,
  userName,
  initialItems,
}: CheckoutFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");
  const syncAttemptedRef = useRef(false);

  const localItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  // Recover gracefully if guest items in localStorage have not synced to DB yet
  useEffect(() => {
    if (
      hasHydrated &&
      !syncAttemptedRef.current &&
      initialItems.length === 0 &&
      localItems.length > 0
    ) {
      syncAttemptedRef.current = true;
      void syncSessionCart(userId).then(() => {
        router.refresh();
      });
    }
  }, [hasHydrated, initialItems.length, localItems.length, userId, router]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: userName || "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (initialItems.length === 0) {
    if (hasHydrated && localItems.length > 0) {
      return (
        <div className="p-10 rounded-2xl bg-white border border-zinc-200 text-center text-xs text-zinc-500">
          Syncing your cart items for checkout...
        </div>
      );
    }

    return (
      <div className="p-12 rounded-3xl bg-white border border-zinc-200 text-center space-y-4">
        <h2 className="text-xl font-bold text-zinc-950">
          Your cart is empty
        </h2>
        <p className="text-xs text-zinc-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="inline-block px-6 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition"
        >
          Browse Products →
        </Link>
      </div>
    );
  }

  const subtotal = initialItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totals = calculateOrderTotals(subtotal);

  const onSubmit = (values: CheckoutFormValues) => {
    setServerError("");
    startTransition(async () => {
      const result = await placeOrderAction(values);
      if (result && !result.success) {
        setServerError(result.message || "Unable to place order.");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Shipping Form */}
      <div className="lg:col-span-7 space-y-6">
        {serverError && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
          >
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="p-6 sm:p-8 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-5"
        >
          <div className="pb-3 border-b border-zinc-100">
            <h2 className="text-base font-bold text-zinc-950">
              Delivery Address
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Enter where our courier should deliver your order.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="checkout-fullName"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-fullName"
                type="text"
                autoComplete="name"
                aria-invalid={!!errors.fullName}
                aria-describedby={
                  errors.fullName ? "checkout-fullName-error" : undefined
                }
                {...register("fullName")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.fullName
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.fullName && (
                <p
                  id="checkout-fullName-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+1 555 234 5678"
                aria-invalid={!!errors.phone}
                aria-describedby={
                  errors.phone ? "checkout-phone-error" : undefined
                }
                {...register("phone")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.phone
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.phone && (
                <p
                  id="checkout-phone-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="checkout-addressLine"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                Street Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-addressLine"
                type="text"
                autoComplete="street-address"
                placeholder="420 Studio Avenue, Suite 12"
                aria-invalid={!!errors.addressLine}
                aria-describedby={
                  errors.addressLine ? "checkout-addressLine-error" : undefined
                }
                {...register("addressLine")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.addressLine
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.addressLine && (
                <p
                  id="checkout-addressLine-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.addressLine.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-city"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                City <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-city"
                type="text"
                autoComplete="address-level2"
                placeholder="San Francisco"
                aria-invalid={!!errors.city}
                aria-describedby={
                  errors.city ? "checkout-city-error" : undefined
                }
                {...register("city")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.city
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.city && (
                <p
                  id="checkout-city-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.city.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-state"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                State <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-state"
                type="text"
                autoComplete="address-level1"
                placeholder="California"
                aria-invalid={!!errors.state}
                aria-describedby={
                  errors.state ? "checkout-state-error" : undefined
                }
                {...register("state")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.state
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.state && (
                <p
                  id="checkout-state-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.state.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="checkout-pincode"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                Pincode / ZIP <span className="text-rose-500">*</span>
              </label>
              <input
                id="checkout-pincode"
                type="text"
                autoComplete="postal-code"
                placeholder="94107"
                aria-invalid={!!errors.pincode}
                aria-describedby={
                  errors.pincode ? "checkout-pincode-error" : undefined
                }
                {...register("pincode")}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  errors.pincode
                    ? "border-rose-400 bg-rose-50/30"
                    : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
                }`}
              />
              {errors.pincode && (
                <p
                  id="checkout-pincode-error"
                  role="alert"
                  className="text-xs text-rose-600 font-medium"
                >
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method (COD Only) */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
            <Truck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-emerald-950">
                Payment Method: Cash on Delivery (COD)
              </p>
              <p className="text-emerald-800 mt-0.5">
                Pay in cash or UPI upon delivery. Totals and inventory are verified on the server when you place your order.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 px-6 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-bold transition active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Placing Order...</span>
              </>
            ) : (
              <span>Place Order (Cash on Delivery) • {formatCurrency(totals.total)}</span>
            )}
          </button>
        </form>
      </div>

      {/* Order Summary */}
      <aside className="lg:col-span-5 p-6 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <h2 className="text-base font-bold text-zinc-950">
            Order Summary ({initialItems.length})
          </h2>
          <Link
            href="/cart"
            className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 underline"
          >
            Edit Cart
          </Link>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {initialItems.map((item) => (
            <div
              key={`${item.productId}::${item.variant}`}
              className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 last:border-none"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-zinc-950 shrink-0">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 text-xs pt-2 border-t border-zinc-100">
          <div className="flex justify-between text-zinc-600">
            <span>Subtotal</span>
            <span className="font-semibold text-zinc-900">
              {formatCurrency(totals.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-zinc-600">
            <span>Shipping Fee</span>
            <span className="font-semibold text-zinc-900">
              {totals.shippingFee === 0 ? "FREE" : formatCurrency(totals.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-zinc-100">
            <span className="text-sm font-bold text-zinc-950">Total Payable</span>
            <span className="text-xl font-extrabold text-zinc-950">
              {formatCurrency(totals.total)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-zinc-500 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Server-verified pricing and live stock reservation on submission.</span>
        </div>
      </aside>
    </div>
  );
}
