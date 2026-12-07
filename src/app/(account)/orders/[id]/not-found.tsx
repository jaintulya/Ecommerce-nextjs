import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="py-12 text-center">
      <div className="max-w-md mx-auto p-8 rounded-3xl bg-white border border-zinc-200 shadow-xs space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-zinc-100 border border-zinc-200 mx-auto flex items-center justify-center font-mono text-lg font-bold text-zinc-500">
          404
        </div>
        <h1 className="text-2xl font-extrabold text-zinc-950">
          Order Not Found
        </h1>
        <p className="text-xs text-zinc-600">
          This order does not exist or belongs to a different account.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/orders"
            className="px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition"
          >
            Back to My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
