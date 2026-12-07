import Link from "next/link";
import ProductSidebar from "@/components/ProductSidebar";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8 p-4 rounded-2xl bg-zinc-100/80 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-zinc-600 font-medium">
          <Link href="/" className="hover:text-zinc-950 transition">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="font-semibold text-zinc-950">
            Products Catalog
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white border border-zinc-200 text-zinc-800 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Live MongoDB Catalog
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 items-start">
        <ProductSidebar />

        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>
    </div>
  );
}
