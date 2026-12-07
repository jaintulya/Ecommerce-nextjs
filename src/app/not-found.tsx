import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="max-w-lg mx-auto px-6 py-20 text-center">
      <div className="p-8 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-zinc-100 border border-zinc-200 mx-auto flex items-center justify-center font-mono text-xl font-bold text-zinc-500">
          404
        </div>
        <h1 className="text-2xl font-extrabold text-zinc-950">
          Page Not Found
        </h1>
        <p className="text-xs text-zinc-600 leading-relaxed">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition"
          >
            Go to Homepage
          </Link>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
