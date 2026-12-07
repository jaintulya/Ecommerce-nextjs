import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getProductById } from "@/lib/services/product.service";
import EditProductForm from "@/components/EditProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);

  const product = await getProductById(id, { includeInactive: true });
  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link href="/admin/products" className="hover:text-slate-950 transition">
              Products
            </Link>
            <span>/</span>
            <span className="font-mono text-slate-600">{product.id}</span>
            <span>/</span>
            <span className="font-semibold text-slate-900">Edit</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Edit: {product.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/products/${product.id}`}
            className="text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
          >
            View in Store
          </Link>
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
          >
            ← Products
          </Link>
        </div>
      </div>

      <EditProductForm product={product} />
    </div>
  );
}
