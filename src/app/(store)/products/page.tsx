import { getCachedProductsListing } from "@/lib/services/product.service";
import ProductCatalogClient from "@/components/ProductCatalogClient";

export const revalidate = 60;

export default async function ProductsPage() {
  const serverTimestamp = new Date().toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "medium",
  });

  const data = await getCachedProductsListing(12);

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b border-zinc-200">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 text-xs font-semibold border border-zinc-200">
            <span>Route: /products</span>
            <span>•</span>
            <span className="font-mono text-emerald-700">ISR (60s)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-mono border border-blue-200">
            <span>Generated: {serverTimestamp} UTC</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
          Products Directory
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 mt-1">
          Explore {data.pagination.total.toLocaleString()} curated items across Electronics, Living, and Workspace with instant search, sorting, and server-side pagination.
        </p>
      </div>

      <ProductCatalogClient
        initialProducts={data.products}
        initialPagination={data.pagination}
        availableBrands={data.facets?.brands || []}
        serverGeneratedAt={`${serverTimestamp} UTC`}
      />
    </div>
  );
}
