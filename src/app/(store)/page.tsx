import Link from "next/link";
import { getCachedFeaturedProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductImage from "@/components/store/ProductImage";

export const revalidate = 60;

const CATEGORY_CARDS = [
  {
    slug: "electronics",
    title: "Electronics",
    description: "Reference audio, smartwatches, flagship mobile devices, and silicon workstations.",
    subLinks: [
      { label: "Earphones", href: "/categories/electronics/earphone" },
      { label: "Smartwatches", href: "/categories/electronics/smartwatch" },
      { label: "Mobile", href: "/categories/electronics/mobile" },
      { label: "Laptops", href: "/categories/electronics/laptop" },
    ],
  },
  {
    slug: "living",
    title: "Living & Lighting",
    description: "Architectural desk lamps, sculptural sconces, and contemporary studio seating.",
    subLinks: [
      { label: "Lighting", href: "/categories/living/lighting" },
      { label: "Furniture", href: "/categories/living/furniture" },
    ],
  },
  {
    slug: "workspace",
    title: "Workspace Tools",
    description: "Precision ergonomic wireless mice and custom low-profile mechanical keyboards.",
    subLinks: [
      { label: "Ergonomic Mice", href: "/categories/workspace/mice" },
      { label: "Keyboards", href: "/categories/workspace/keyboards" },
    ],
  },
];

export default async function HomePage() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME ||
    process.env.STORE_NAME ||
    "NovaMarket";

  const { featured, newArrivals, categoryCounts } =
    await getCachedFeaturedProducts();

  const countsByCategory = new Map<string, number>();
  for (const row of categoryCounts) {
    const cat = row._id.category;
    countsByCategory.set(cat, (countsByCategory.get(cat) || 0) + row.count);
  }

  const heroProduct = featured[0];

  return (
    <main className="font-sans">
      {/* Hero Section */}
      <section className="border-b border-zinc-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold tracking-wide uppercase border border-zinc-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
              <span>6,100+ Curated Studio Essentials</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-950 leading-[1.08]">
              Thoughtful essentials, <br />
              crafted for everyday life.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 max-w-xl leading-relaxed">
              Welcome to <strong className="text-zinc-950 font-semibold">{storeName}</strong>.
              Discover precision acoustics, ergonomic workspace instruments, and timeless living pieces backed by Cash on Delivery and 7-day returns.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="px-8 py-3.5 rounded-full font-semibold text-sm bg-zinc-950 hover:bg-zinc-800 text-white transition active:scale-95 shadow-sm"
              >
                Browse All Products
              </Link>
              <Link
                href="/categories"
                className="px-8 py-3.5 rounded-full font-semibold text-sm bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 transition active:scale-95"
              >
                Explore Categories
              </Link>
            </div>
          </div>

          {/* Hero Flagship Card */}
          {heroProduct && (
            <div className="lg:col-span-5">
              <div className="store-card rounded-2xl p-6 bg-zinc-50/70 border border-zinc-200">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Top Rated Highlight
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {heroProduct.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                <div className="relative w-full h-56 rounded-xl overflow-hidden bg-white border border-zinc-200/80 my-4 shadow-xs">
                  <ProductImage
                    src={heroProduct.images?.[0]}
                    alt={heroProduct.name}
                    fallbackLabel={heroProduct.brand}
                    priority
                    className="object-cover"
                  />
                </div>

                <div className="space-y-1 mb-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    {heroProduct.brand} • ★ {heroProduct.rating.toFixed(1)}
                  </p>
                  <p className="text-base font-bold text-zinc-950 line-clamp-1">
                    {heroProduct.name}
                  </p>
                  <p className="text-sm font-extrabold text-zinc-900">
                    {heroProduct.formattedPrice}
                  </p>
                </div>

                <Link
                  href={`/products/${heroProduct.id}`}
                  className="block text-center w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition active:scale-95"
                >
                  Inspect Product Details →
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-6 py-14 border-b border-zinc-200/70">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              Departments
            </p>
            <h2 className="text-2xl font-extrabold text-zinc-950 tracking-tight mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition"
          >
            All Categories →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORY_CARDS.map((cat) => (
            <div
              key={cat.slug}
              className="rounded-2xl p-6 bg-white border border-zinc-200 shadow-2xs flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400">
                    /categories/{cat.slug}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                    {(countsByCategory.get(cat.slug) || 0).toLocaleString()} items
                  </span>
                </div>
                <h3 className="text-lg font-bold text-zinc-950 mt-2">
                  {cat.title}
                </h3>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  {cat.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.subLinks.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href={`/categories/${cat.slug}`}
                className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition"
              >
                Explore {cat.title} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-6 py-14 border-b border-zinc-200/70">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              Highest Rated
            </p>
            <h2 className="text-2xl font-extrabold text-zinc-950 tracking-tight mt-1">
              Featured Products
            </h2>
          </div>
          <Link
            href="/products?sort=rating"
            className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition"
          >
            View Top Rated →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-6 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              Latest Additions
            </p>
            <h2 className="text-2xl font-extrabold text-zinc-950 tracking-tight mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition"
          >
            Shop New Arrivals →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
