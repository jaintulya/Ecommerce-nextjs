import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

type ShopCatchAllPageProps = {
  params: Promise<{ slug: string[] }>;
};

export default async function ShopCatchAllPage({
  params,
}: ShopCatchAllPageProps) {
  const { slug } = await params;
  const category = slug[0]?.toLowerCase();
  const subCategory = slug[1]?.toLowerCase();

  const data = await listProducts({
    category,
    subCategory,
    limit: 8,
    page: 1,
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
          <span>Catch-All Route</span>
          <span>•</span>
          <span className="font-mono text-zinc-600">/shop/[...slug]</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          Shop: {slug.join(" / ")}
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Showing {data.products.length} matching products ({data.pagination.total.toLocaleString()} total).
        </p>
      </div>

      {data.products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-white border border-zinc-200 text-center space-y-3">
          <p className="text-sm text-zinc-600">
            No exact matches for path segments {JSON.stringify(slug)}.
          </p>
          <Link
            href="/products"
            className="inline-block px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs font-semibold"
          >
            Browse All Products →
          </Link>
        </div>
      )}
    </div>
  );
}
