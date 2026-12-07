import Link from "next/link";

export default function AdminProductNotFound() {
  return (
    <div className="py-12 text-center">
      <div className="max-w-md mx-auto p-8 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center font-mono text-lg font-bold text-slate-500">
          404
        </div>
        <h1 className="text-2xl font-extrabold text-slate-950">
          Product Not Found
        </h1>
        <p className="text-xs text-slate-600">
          The requested product does not exist or has been permanently removed.
        </p>
        <Link
          href="/admin/products"
          className="inline-block px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition"
        >
          Back to Admin Products
        </Link>
      </div>
    </div>
  );
}
