"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const CATEGORIES = [
  { label: "All Departments", cat: null },
  { label: "Electronics", cat: "electronics" },
  { label: "Living & Decor", cat: "living" },
  { label: "Workspace & Office", cat: "workspace" },
];

const SUBCATEGORIES = [
  { label: "Earphones & Audio", cat: "electronics", sub: "earphone" },
  { label: "Smartwatches", cat: "electronics", sub: "smartwatch" },
  { label: "Smartphones", cat: "electronics", sub: "mobile" },
  { label: "Laptops & Computing", cat: "electronics", sub: "laptop" },
  { label: "Lighting", cat: "living", sub: "lighting" },
  { label: "Furniture", cat: "living", sub: "furniture" },
  { label: "Ergonomic Mice", cat: "workspace", sub: "mice" },
  { label: "Mechanical Keyboards", cat: "workspace", sub: "keyboards" },
];

const FEATURED_BRANDS = [
  "Nova Acoustics",
  "Chronos Atelier",
  "Solstice Studio",
  "Forma Ergonomics",
  "Apple",
  "Sony",
  "Keychron",
  "Herman Miller",
];

function ProductSidebarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subCategory") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentMin = searchParams.get("minPrice") || "";
  const currentMax = searchParams.get("maxPrice") || "";

  const [minInput, setMinInput] = useState(currentMin);
  const [maxInput, setMaxInput] = useState(currentMax);

  const buildUrl = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", "1");
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      buildUrl({
        minPrice: minInput.trim() || null,
        maxPrice: maxInput.trim() || null,
      })
    );
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-7 bg-white lg:bg-transparent p-5 lg:p-0 rounded-2xl lg:rounded-none border lg:border-none border-zinc-200">
      <div className="pb-4 border-b border-zinc-200">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-1">
          Catalog Filters
        </span>
        <h3 className="text-sm font-bold text-zinc-950">Browse &amp; Refine</h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Filter across 6,100+ items by department, brand, and price.
        </p>
      </div>

      {/* Departments */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
          Departments
        </h4>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => {
            const isActive =
              (cat.cat === null && !currentCategory && pathname === "/products") ||
              (cat.cat !== null &&
                currentCategory.toLowerCase() === cat.cat &&
                !currentSubCategory);

            return (
              <Link
                key={cat.label}
                href={buildUrl({ category: cat.cat, subCategory: null })}
                className={`block px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? "bg-zinc-950 text-white shadow-xs"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Subcategories */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
          Subcategories
        </h4>
        <div className="space-y-1">
          {SUBCATEGORIES.map((sub) => {
            const isActive =
              currentCategory.toLowerCase() === sub.cat &&
              currentSubCategory.toLowerCase() === sub.sub;
            return (
              <Link
                key={`${sub.cat}-${sub.sub}`}
                href={buildUrl({ category: sub.cat, subCategory: sub.sub })}
                className={`block text-xs py-1.5 px-3 rounded-xl transition ${
                  isActive
                    ? "bg-zinc-950 text-white font-bold"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {sub.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
          Featured Brands
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {FEATURED_BRANDS.map((brand) => {
            const active =
              currentBrand.toLowerCase() === brand.toLowerCase();
            return (
              <Link
                key={brand}
                href={buildUrl({ brand: active ? null : brand })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                  active
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                {brand}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Price Filter */}
      <div className="pt-4 border-t border-zinc-200 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Price Range (USD)
        </h4>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <Link
            href={buildUrl({ minPrice: null, maxPrice: "150" })}
            className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700"
          >
            Under $150
          </Link>
          <Link
            href={buildUrl({ minPrice: "150", maxPrice: "350" })}
            className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700"
          >
            $150 – $350
          </Link>
          <Link
            href={buildUrl({ minPrice: "350", maxPrice: null })}
            className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700"
          >
            $350+
          </Link>
        </div>

        <form onSubmit={handlePriceApply} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="sidebar-min-price" className="sr-only">
                Minimum price
              </label>
              <input
                id="sidebar-min-price"
                type="number"
                min="0"
                placeholder="Min $"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs focus:outline-none focus:border-zinc-950"
              />
            </div>
            <div>
              <label htmlFor="sidebar-max-price" className="sr-only">
                Maximum price
              </label>
              <input
                id="sidebar-max-price"
                type="number"
                min="0"
                placeholder="Max $"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs focus:outline-none focus:border-zinc-950"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            Apply Price Filter
          </button>
        </form>
      </div>
    </aside>
  );
}

function ProductSidebarSkeleton() {
  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-6 bg-white lg:bg-transparent p-5 lg:p-0 rounded-2xl lg:rounded-none border lg:border-none border-zinc-200 animate-pulse">
      <div className="pb-4 border-b border-zinc-200 space-y-2">
        <div className="h-3 bg-zinc-200 rounded w-24" />
        <div className="h-5 bg-zinc-300 rounded w-36" />
      </div>
      <div className="space-y-2">
        <div className="h-8 bg-zinc-100 rounded-xl w-full" />
        <div className="h-8 bg-zinc-100 rounded-xl w-full" />
        <div className="h-8 bg-zinc-100 rounded-xl w-full" />
      </div>
    </aside>
  );
}

export default function ProductSidebar() {
  return (
    <Suspense fallback={<ProductSidebarSkeleton />}>
      <ProductSidebarContent />
    </Suspense>
  );
}
