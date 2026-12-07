import Link from "next/link";
import { getCachedFeaturedProducts } from "@/lib/services/product.service";

export const revalidate = 60;

const CATEGORY_METADATA: Record<
  string,
  { title: string; description: string }
> = {
  electronics: {
    title: "Electronics",
    description:
      "Smart audio, mobile devices, computing workstations, and precision timepieces.",
  },
  living: {
    title: "Living & Lighting",
    description:
      "Ambient architectural lamps, sculptural lighting, and contemporary studio furniture.",
  },
  workspace: {
    title: "Workspace & Office",
    description:
      "Ergonomic wireless mice, custom mechanical keyboards, and productivity essentials.",
  },
};

export default async function CategoriesPage() {
  const { categoryCounts } = await getCachedFeaturedProducts();

  const grouped = new Map<
    string,
    { total: number; subs: { name: string; count: number }[] }
  >();

  for (const row of categoryCounts) {
    const cat = row._id.category;
    const sub = row._id.subCategory || "general";
    const entry = grouped.get(cat) || { total: 0, subs: [] };
    entry.total += row.count;
    entry.subs.push({ name: sub, count: row.count });
    grouped.set(cat, entry);
  }

  const categories = Array.from(grouped.entries()).map(([slug, info]) => ({
    slug,
    title:
      CATEGORY_METADATA[slug]?.title ||
      slug.charAt(0).toUpperCase() + slug.slice(1),
    description:
      CATEGORY_METADATA[slug]?.description ||
      `Explore curated ${slug} products in our catalog.`,
    total: info.total,
    subcategories: info.subs,
  }));

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8 pb-6 border-b border-zinc-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold mb-3 border border-zinc-200">
          <span>Route: /categories</span>
          <span>•</span>
          <span className="font-mono text-emerald-700">ISR (60s)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          Product Categories
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Browse departments and nested subcategories backed by live MongoDB inventory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.slug}
            className="store-card rounded-2xl p-6 bg-white flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-zinc-400">
                  /{cat.slug}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                  {cat.total.toLocaleString()} items
                </span>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 mt-2">
                {cat.title}
              </h2>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                {cat.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {cat.subcategories.map((sub) => (
                  <Link
                    key={sub.name}
                    href={`/categories/${encodeURIComponent(
                      cat.slug
                    )}/${encodeURIComponent(sub.name)}`}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-medium transition"
                  >
                    {sub.name} ({sub.count})
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-100">
              <Link
                href={`/categories/${encodeURIComponent(cat.slug)}`}
                className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition active:scale-95"
              >
                Explore {cat.title} →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
