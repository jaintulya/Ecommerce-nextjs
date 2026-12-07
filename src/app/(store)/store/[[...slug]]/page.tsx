import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

type StoreOptionalCatchAllPageProps = {
  params: Promise<{ slug?: string[] }>;
};

export default async function StoreOptionalCatchAllPage({
  params,
}: StoreOptionalCatchAllPageProps) {
  const { slug } = await params;
  const category = slug?.[0]?.toLowerCase();
  const subCategory = slug?.[1]?.toLowerCase();

  const data = await listProducts({
    category,
    subCategory,
    limit: 8,
    page: 1,
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="pb-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
            <span>Optional Catch-All Route</span>
            <span>•</span>
            <span className="font-mono text-zinc-600">/store/[[...slug]]</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            {slug?.length ? `Store: ${slug.join(" / ")}` : "Store Front"}
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            {data.pagination.total.toLocaleString()} products available.
          </p>
        </div>

        <Link
          href="/products"
          className="px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs font-semibold shrink-0"
        >
          Full Catalog →
        </Link>
      </div>

      {data.products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
