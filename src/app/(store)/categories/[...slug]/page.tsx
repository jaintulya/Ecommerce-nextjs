import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCachedCategoryProducts,
  getCachedFeaturedProducts,
} from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return [
    { slug: ["electronics"] },
    { slug: ["electronics", "mobile"] },
    { slug: ["electronics", "earphone"] },
    { slug: ["electronics", "smartwatch"] },
    { slug: ["electronics", "laptop"] },
    { slug: ["living"] },
    { slug: ["living", "lighting"] },
    { slug: ["living", "furniture"] },
    { slug: ["workspace"] },
    { slug: ["workspace", "mice"] },
    { slug: ["workspace", "keyboards"] },
  ];
}

interface CategorySlugPageProps {
  params: Promise<{ slug: string[] }>;
}

export default async function CategorySlugPage({
  params,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const category = decodeURIComponent(slug[0] || "").toLowerCase();
  const subCategory = slug[1]
    ? decodeURIComponent(slug[1]).toLowerCase()
    : undefined;

  if (!category) {
    notFound();
  }

  const [data, featuredData] = await Promise.all([
    getCachedCategoryProducts(category, subCategory, 24),
    getCachedFeaturedProducts(),
  ]);

  const subcategoriesForDept = featuredData.categoryCounts
    .filter((row) => row._id.category === category)
    .map((row) => ({
      name: row._id.subCategory,
      count: row.count,
    }));

  if (data.products.length === 0 && subcategoriesForDept.length === 0) {
    notFound();
  }

  const formatLabel = (val: string) =>
    val.charAt(0).toUpperCase() + val.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Category Breadcrumb"
        className="flex items-center gap-2 text-xs text-zinc-500 font-medium"
      >
        <Link href="/" className="hover:text-zinc-950 transition">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-zinc-950 transition">
          Categories
        </Link>
        <span>/</span>
        {subCategory ? (
          <>
            <Link
              href={`/categories/${encodeURIComponent(category)}`}
              className="hover:text-zinc-950 transition"
            >
              {formatLabel(category)}
            </Link>
            <span>/</span>
            <span className="text-zinc-950 font-bold">
              {formatLabel(subCategory)}
            </span>
          </>
        ) : (
          <span className="text-zinc-950 font-bold">
            {formatLabel(category)}
          </span>
        )}
      </nav>

      {/* Header */}
      <div className="pb-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
            <span>
              /categories/{category}
              {subCategory ? `/${subCategory}` : ""}
            </span>
            <span>•</span>
            <span className="font-mono text-emerald-700">ISR</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            {subCategory
              ? `${formatLabel(category)} — ${formatLabel(subCategory)}`
              : `${formatLabel(category)} Department`}
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Showing {data.products.length} of{" "}
            {data.pagination.total.toLocaleString()} active items in this category.
          </p>
        </div>

        <Link
          href={`/products?category=${encodeURIComponent(category)}${
            subCategory
              ? `&subCategory=${encodeURIComponent(subCategory)}`
              : ""
          }`}
          className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition shrink-0"
        >
          Filter &amp; Paginate All ({data.pagination.total.toLocaleString()}) →
        </Link>
      </div>

      {/* Subcategory Pills */}
      {subcategoriesForDept.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/categories/${encodeURIComponent(category)}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              !subCategory
                ? "bg-zinc-950 text-white border-zinc-950"
                : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            All {formatLabel(category)}
          </Link>
          {subcategoriesForDept.map((sub) => (
            <Link
              key={sub.name}
              href={`/categories/${encodeURIComponent(
                category
              )}/${encodeURIComponent(sub.name)}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                subCategory === sub.name
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {formatLabel(sub.name)} ({sub.count})
            </Link>
          ))}
        </div>
      )}

      {/* Real MongoDB Products Grid */}
      {data.products.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-zinc-200 space-y-3">
          <p className="text-sm font-semibold text-zinc-800">
            No products found in this subcategory.
          </p>
          <Link
            href={`/categories/${encodeURIComponent(category)}`}
            className="inline-block px-4 py-2 rounded-xl bg-zinc-950 text-white text-xs font-semibold"
          >
            Back to {formatLabel(category)}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
