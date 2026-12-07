import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import AddProductForm from "@/components/AddProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin("/admin/products/new");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link href="/admin/products" className="hover:text-slate-950 transition">
              Products
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900">New Product</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Add New Catalog Product
          </h1>
        </div>

        <Link
          href="/admin/products"
          className="text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
        >
          ← Back to Products
        </Link>
      </div>

      <AddProductForm />
    </div>
  );
}
