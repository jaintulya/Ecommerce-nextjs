import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listProducts } from "@/lib/services/product.service";
import DeleteProductButton from "@/components/DeleteProductButton";
import ToggleProductActiveButton from "@/components/admin/ToggleProductActiveButton";
import ProductImage from "@/components/store/ProductImage";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await requireAdmin("/admin/products");
  const sp = await searchParams;
  const search = sp.search || "";
  const category = sp.category || "all";
  const page = Math.max(1, Number(sp.page) || 1);

  const data = await listProducts({
    search,
    category,
    page,
    limit: 15,
    includeInactive: true,
    includeFacets: true,
  });

  const buildUrl = (updates: Record<string, string | null>) => {
    const q = new URLSearchParams();
    const nextSearch = updates.search !== undefined ? updates.search : search;
    const nextCat = updates.category !== undefined ? updates.category : category;
    const nextPage = updates.page ?? String(page);
    if (nextSearch) q.set("search", nextSearch);
    if (nextCat && nextCat !== "all") q.set("category", nextCat);
    if (nextPage !== "1") q.set("page", nextPage);
    const qs = q.toString();
    return `/admin/products${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Product Catalog Management
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {data.pagination.total.toLocaleString()} products in MongoDB. Products with existing orders are soft-deleted (archived) to preserve order snapshots.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition self-start sm:self-auto"
        >
          + Add Product
        </Link>
      </div>

      {/* Search & Category Filter */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All Departments" },
            { key: "electronics", label: "Electronics" },
            { key: "living", label: "Living" },
            { key: "workspace", label: "Workspace" },
          ].map((cat) => (
            <Link
              key={cat.key}
              href={buildUrl({ category: cat.key, page: "1" })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                category === cat.key
                  ? "bg-slate-950 text-white border-slate-950"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        <form action="/admin/products" method="GET" className="flex gap-2">
          {category !== "all" && (
            <input type="hidden" name="category" value={category} />
          )}
          <label htmlFor="admin-product-search" className="sr-only">
            Search products
          </label>
          <input
            id="admin-product-search"
            name="search"
            type="text"
            defaultValue={search}
            placeholder="Search name, brand, category..."
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:border-indigo-600 w-56"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.products.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <ProductImage
                          src={prod.images?.[0]}
                          alt={prod.name}
                          fallbackLabel={prod.brand}
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-950 truncate max-w-60">
                          {prod.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {prod.id} • {prod.brand}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium border border-slate-200">
                      {prod.category}
                    </span>
                    {prod.subCategory && (
                      <span className="ml-1 text-[11px] font-mono text-slate-400">
                        /{prod.subCategory}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-950">
                    {prod.formattedPrice}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`font-semibold ${
                        prod.stock === 0
                          ? "text-rose-600"
                          : prod.stock <= 5
                          ? "text-amber-600"
                          : "text-emerald-700"
                      }`}
                    >
                      {prod.stock} units
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-mono">
                    ★ {prod.rating.toFixed(1)} ({prod.numReviews})
                  </td>
                  <td className="py-3.5 px-4">
                    <ToggleProductActiveButton
                      productId={prod.id}
                      isActive={prod.isActive}
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/products/${prod.id}`}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                      >
                        View
                      </Link>
                      <Link
                        href={`/admin/products/${prod.id}/edit`}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton
                        productId={prod.id}
                        productName={prod.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages} (
            {data.pagination.total.toLocaleString()} items)
          </span>
          <div className="flex gap-2">
            {data.pagination.hasPrevPage && (
              <Link
                href={buildUrl({ page: String(data.pagination.page - 1) })}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 font-semibold"
              >
                ← Previous
              </Link>
            )}
            {data.pagination.hasNextPage && (
              <Link
                href={buildUrl({ page: String(data.pagination.page + 1) })}
                className="px-3.5 py-1.5 rounded-lg bg-slate-950 text-white font-semibold"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
