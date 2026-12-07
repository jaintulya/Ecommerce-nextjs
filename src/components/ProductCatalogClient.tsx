"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { PaginationMeta, Product } from "@/types/product";
import ProductCard from "@/components/store/ProductCard";

interface ProductCatalogClientProps {
  initialProducts: Product[];
  initialPagination: PaginationMeta;
  availableBrands: string[];
  serverGeneratedAt: string;
}

function CatalogContent({
  initialProducts,
  initialPagination,
  availableBrands,
  serverGeneratedAt,
}: ProductCatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "all";
  const urlSubCategory = searchParams.get("subCategory") || "all";
  const urlBrand = searchParams.get("brand") || "all";
  const urlSort = searchParams.get("sort") || "default";
  const urlMinPrice = searchParams.get("minPrice") || "";
  const urlMaxPrice = searchParams.get("maxPrice") || "";
  const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [fetchedResult, setFetchedResult] = useState<{
    queryKey: string;
    products: Product[];
    pagination: PaginationMeta;
  } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasActiveQuery =
    Boolean(urlSearch) ||
    urlCategory !== "all" ||
    urlSubCategory !== "all" ||
    urlBrand !== "all" ||
    urlSort !== "default" ||
    Boolean(urlMinPrice) ||
    Boolean(urlMaxPrice) ||
    urlPage > 1;

  const queryKey = searchParams.toString();

  // Fetch server-paginated & filtered products whenever URL query parameters change
  useEffect(() => {
    if (!hasActiveQuery) return;

    const controller = new AbortController();
    const apiParams = new URLSearchParams();
    apiParams.set("limit", String(initialPagination.limit));
    apiParams.set("page", String(urlPage));
    if (urlSearch) apiParams.set("search", urlSearch);
    if (urlCategory !== "all") apiParams.set("category", urlCategory);
    if (urlSubCategory !== "all") apiParams.set("subCategory", urlSubCategory);
    if (urlBrand !== "all") apiParams.set("brand", urlBrand);
    if (urlSort !== "default") apiParams.set("sort", urlSort);
    if (urlMinPrice) apiParams.set("minPrice", urlMinPrice);
    if (urlMaxPrice) apiParams.set("maxPrice", urlMaxPrice);

    fetch(`/api/products?${apiParams.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { products: Product[]; pagination: PaginationMeta } | null) => {
          if (data && !controller.signal.aborted) {
            setFetchedResult({
              queryKey,
              products: data.products,
              pagination: data.pagination,
            });
          }
        }
      )
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Failed to fetch filtered products:", err);
        }
      });

    return () => controller.abort();
  }, [
    hasActiveQuery,
    queryKey,
    initialPagination.limit,
    urlSearch,
    urlCategory,
    urlSubCategory,
    urlBrand,
    urlSort,
    urlMinPrice,
    urlMaxPrice,
    urlPage,
  ]);

  const products = hasActiveQuery
    ? fetchedResult?.products ?? initialProducts
    : initialProducts;
  const pagination = hasActiveQuery
    ? fetchedResult?.pagination ?? initialPagination
    : initialPagination;
  const isLoading = hasActiveQuery && fetchedResult?.queryKey !== queryKey;

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all" || val === "default") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    const qs = next.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateParams({ search: value.trim() || null, page: "1" });
    }, 300);
  };

  const handleResetFilters = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  const startItem =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className="space-y-6">
      <section className="p-5 sm:p-6 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <input
              id="catalog-search"
              type="text"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search products, brands, specs..."
              className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-xs text-zinc-900 bg-zinc-50/50 focus:bg-white transition"
            />
            <span className="absolute left-3 top-2.5 text-zinc-400 text-xs">
              🔍
            </span>
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="catalog-brand" className="sr-only">
              Filter by brand
            </label>
            <select
              id="catalog-brand"
              value={urlBrand}
              onChange={(e) =>
                updateParams({ brand: e.target.value, page: "1" })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-xs text-zinc-800 bg-zinc-50/50 focus:bg-white cursor-pointer"
            >
              <option value="all">All Brands</option>
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={urlSort}
              onChange={(e) =>
                updateParams({ sort: e.target.value, page: "1" })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 focus:border-zinc-950 focus:outline-none text-xs text-zinc-800 bg-zinc-50/50 focus:bg-white cursor-pointer"
            >
              <option value="default">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Rating: Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "All", value: "all" },
              { label: "Electronics", value: "electronics" },
              { label: "Living", value: "living" },
              { label: "Workspace", value: "workspace" },
            ].map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() =>
                  updateParams({
                    category: cat.value,
                    subCategory: null,
                    page: "1",
                  })
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  urlCategory.toLowerCase() === cat.value
                    ? "bg-zinc-950 text-white"
                    : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {hasActiveQuery && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-xs font-medium cursor-pointer transition"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-zinc-950">
            {urlCategory !== "all"
              ? `${urlCategory.charAt(0).toUpperCase() + urlCategory.slice(1)}${
                  urlSubCategory !== "all" ? ` / ${urlSubCategory}` : ""
                }`
              : "All Catalog Items"}
          </h2>
          <p className="text-xs text-zinc-500">
            Showing {startItem}–{endItem} of{" "}
            {pagination.total.toLocaleString()} matching products
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
          {isLoading && (
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
              Updating...
            </span>
          )}
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </div>
      </div>

      {products.length === 0 && !isLoading ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-zinc-200 space-y-3">
          <p className="text-sm font-semibold text-zinc-800">
            No products match your current filters.
          </p>
          <p className="text-xs text-zinc-500">
            Try clearing search keywords, price bounds, or department filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-block px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-950 text-white hover:bg-zinc-800 transition cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 transition-opacity ${
            isLoading ? "opacity-60" : "opacity-100"
          }`}
        >
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="p-4 rounded-2xl bg-white border border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-zinc-600">
            Page <span className="font-bold text-zinc-950">{pagination.page}</span>{" "}
            of{" "}
            <span className="font-bold text-zinc-950">
              {pagination.totalPages}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateParams({ page: String(Math.max(1, pagination.page - 1)) })
              }
              disabled={!pagination.hasPrevPage}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-800 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              ← Previous
            </button>

            <button
              type="button"
              onClick={() =>
                updateParams({
                  page: String(
                    Math.min(pagination.totalPages, pagination.page + 1)
                  ),
                })
              }
              disabled={!pagination.hasNextPage}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-500 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-[11px]">
          Initial ISR Snapshot: <strong className="text-zinc-800">{serverGeneratedAt}</strong>
        </span>
        <span className="text-[11px] text-zinc-500">
          ISR 60s + MongoDB Server-Side Pagination
        </span>
      </div>
    </div>
  );
}

export default function ProductCatalogClient(
  props: ProductCatalogClientProps
) {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-zinc-100" />
          ))}
        </div>
      }
    >
      <CatalogContent {...props} />
    </Suspense>
  );
}
