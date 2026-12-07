import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME ||
    process.env.STORE_NAME ||
    "NovaMarket";

  return (
    <footer className="bg-white border-t border-zinc-200 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-zinc-100">
          <div className="space-y-3">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo.svg"
                alt={`${storeName} Logo`}
                width={160}
                height={36}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Thoughtful everyday essentials, audiophile acoustics, and minimal
              living pieces crafted for generational longevity.
            </p>
            <p className="text-xs text-zinc-400 font-mono">
              {storeName} • Full-Stack App Router
            </p>
          </div>

          <div>
            <p className="text-xs font-bold text-zinc-950 uppercase tracking-wider mb-3">
              Explore Store
            </p>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <Link href="/" className="hover:text-zinc-950 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-zinc-950 transition">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-zinc-950 transition">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/categories/electronics" className="hover:text-zinc-950 transition">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-zinc-950 transition">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold text-zinc-950 uppercase tracking-wider mb-3">
              Customer Support
            </p>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <Link href="/about" className="hover:text-zinc-950 transition">
                  About Atelier
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-zinc-950 transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-zinc-950 transition">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-zinc-950 transition font-semibold text-zinc-800">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-zinc-950 transition">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold text-zinc-950 uppercase tracking-wider mb-3">
              Fulfillment &amp; Payment
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed mb-3">
              Every order ships with insured 24-hour dispatch, 7-day easy returns, and Pay on Delivery convenience.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
              <span className="px-2.5 py-1 bg-zinc-100 rounded border border-zinc-200 font-mono text-[10px] font-semibold">
                CASH ON DELIVERY
              </span>
              <span className="px-2.5 py-1 bg-zinc-100 rounded border border-zinc-200 font-mono text-[10px]">
                7-DAY RETURNS
              </span>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 {storeName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-zinc-950 transition">
              Privacy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-zinc-950 transition">
              Terms
            </Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-zinc-950 transition">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
