export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8 pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
          <span>Route: /terms</span>
          <span>•</span>
          <span className="font-mono text-emerald-700">Static Rendering</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          Terms of Service &amp; Policies
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Legal terms, Cash on Delivery policy, and 7-day return agreements for NovaMarket.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-xs space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-zinc-950 mb-2">1. Overview</h2>
          <p>
            By accessing our store, you agree to comply with our conditions of use. Our hardware, acoustics, and home items are backed by direct manufacturer warranties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-zinc-950 mb-2">2. Cash on Delivery &amp; Shipping</h2>
          <p>
            Orders are placed with Cash on Delivery (COD). Shipping is complimentary on orders of $250 or more; otherwise a $15.00 flat shipping fee applies. Orders may be cancelled while Pending or Confirmed before dispatch.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-zinc-950 mb-2">3. 7-Day Returns</h2>
          <p>
            Customers may request a return within 7 calendar days of delivery directly from the order details page. Once approved by an administrator, inventory is restocked and refund entries are recorded.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-zinc-950 mb-2">4. Privacy &amp; Data Handling</h2>
          <p>
            Passwords are encrypted with bcrypt, sessions are secured server-side, and user order history is restricted strictly to the owning account and store administrators.
          </p>
        </section>
      </div>
    </div>
  );
}
