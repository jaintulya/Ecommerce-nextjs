import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="py-12 sm:py-20 text-center">
      <div className="max-w-lg mx-auto p-8 sm:p-10 rounded-3xl bg-white border border-zinc-200 shadow-sm space-y-6">
        {/* 404 Visual Icon */}
        <div className="w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 mx-auto flex items-center justify-center text-zinc-500 font-mono text-xl font-bold shadow-xs">
          404
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-mono font-semibold border border-amber-200">
            <span>Product Not Found: not-found.tsx</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">
            Item Does Not Exist
          </h1>

          <p className="text-sm text-zinc-600 leading-relaxed">
            The product you requested could not be located in our catalog. It may have been archived, discontinued, or the SKU identifier in the URL may be incorrect.
          </p>
        </div>

        {/* Helpful navigation suggestions */}
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100 text-xs text-zinc-500 space-y-1">
          <p className="font-semibold text-zinc-700">Looking for another item?</p>
          <p>Explore our 6,000+ certified catalog pieces across Electronics, Living, and Workspace.</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold shadow-xs transition active:scale-95 flex items-center justify-center gap-2"
          >
            <span>←</span>
            <span>Back to Products Catalog</span>
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition flex items-center justify-center"
          >
            Visit Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
