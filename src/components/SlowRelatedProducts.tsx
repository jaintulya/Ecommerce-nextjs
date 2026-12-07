import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import type { Product } from "@/types/product";

interface SlowRelatedProductsProps {
  category: string;
  currentProductId: string;
  subCategory?: string;
}

export default async function SlowRelatedProducts({
  category,
  currentProductId,
  subCategory,
}: SlowRelatedProductsProps) {
  let relatedItems: Product[] = [];
  try {
    const data = await listProducts({
      category,
      subCategory,
      limit: 4,
    });
    relatedItems = (data.products || [])
      .filter((p) => p.id !== currentProductId)
      .slice(0, 3);
  } catch (err) {
    console.error("Could not fetch related products:", err);
  }

  if (relatedItems.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-mono text-zinc-400 uppercase font-bold">
            Curated Recommendations
          </span>
          <h3 className="text-base font-bold text-zinc-950">
            Similar Curations in {category}
          </h3>
        </div>
        <Link
          href={`/products?category=${encodeURIComponent(category)}`}
          className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition"
        >
          Browse {category} →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {relatedItems.map((item) => (
          <div
            key={item.id}
            className="group p-4 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs hover:shadow-sm transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono mb-2">
                <span className="truncate uppercase font-bold text-zinc-500">
                  {item.brand}
                </span>
                <span>★ {item.rating.toFixed(1)}</span>
              </div>
              <h4 className="text-xs font-bold text-zinc-900 group-hover:text-zinc-600 line-clamp-1">
                {item.name}
              </h4>
              <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1">
                {item.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-950">
                {item.formattedPrice}
              </span>
              <Link
                href={`/products/${item.id}`}
                className="text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 transition"
              >
                View →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RelatedProductsFallback() {
  return (
    <div className="space-y-4 pt-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-4 bg-zinc-200 rounded w-36" />
          <div className="h-5 bg-zinc-300 rounded-md w-56" />
        </div>
        <div className="h-4 bg-zinc-100 rounded w-24" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs space-y-3 h-36 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex justify-between">
                <div className="h-3 bg-zinc-200 rounded w-16" />
                <div className="h-3 bg-zinc-100 rounded w-10" />
              </div>
              <div className="h-4 bg-zinc-200 rounded w-3/4" />
              <div className="h-2.5 bg-zinc-100 rounded w-full" />
            </div>
            <div className="pt-2 border-t border-zinc-100 flex justify-between items-center">
              <div className="h-4 bg-zinc-200 rounded w-14" />
              <div className="h-3 bg-zinc-100 rounded w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
