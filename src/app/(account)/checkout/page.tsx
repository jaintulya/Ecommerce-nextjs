import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import CheckoutForm from "@/components/orders/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cartItems = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-zinc-200">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold border border-zinc-200 mb-2">
          <span>Route: /checkout</span>
          <span>•</span>
          <span className="font-mono text-zinc-600">Cash on Delivery</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
          Checkout
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 mt-1">
          Review your database-synced cart and enter your shipping address.
        </p>
      </div>

      <CheckoutForm
        userId={user.id}
        userName={user.name}
        initialItems={cartItems}
      />
    </div>
  );
}
