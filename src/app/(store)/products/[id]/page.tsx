import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCachedProductById,
  getStaticParamProductIds,
} from "@/lib/services/product.service";
import BackButton from "@/components/BackButton";
import ProductImage from "@/components/store/ProductImage";
import ProductPurchaseControls from "@/components/store/ProductPurchaseControls";
import ProductAccordion from "@/components/ProductAccordion";
import SlowRelatedProducts, {
  RelatedProductsFallback,
} from "@/components/SlowRelatedProducts";
import ProductReviewsSection, {
  ReviewsSectionFallback,
} from "@/components/store/ProductReviewsSection";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const ids = await getStaticParamProductIds(10);
    return ids.map((id) => ({ id }));
  } catch {
    return [
      { id: "prod-1" },
      { id: "prod-2" },
      { id: "prod-3" },
      { id: "prod-4" },
    ];
  }
}

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getCachedProductById(id);

  if (!product) {
    notFound();
  }

  const generationTime = new Date().toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "medium",
  });

  const variants = product.variants?.length
    ? product.variants
    : [
        {
          id: `${product.id}-standard`,
          name: "Standard Edition",
          colorCode: "#18181b",
          sku: `SKU-${product.id}-STD`,
          inStock: product.stock > 0,
        },
      ];

  const specs = product.specs?.length
    ? product.specs
    : [
        { label: "SKU Identifier", value: product.id },
        { label: "Department", value: product.category },
        { label: "Manufacturer", value: product.brand },
        { label: "Warranty", value: "2-Year Direct Guarantee" },
      ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 gap-3">
        <div className="flex items-center gap-3">
          <BackButton />
          <span className="text-xs text-zinc-400">/</span>
          <span className="text-xs font-mono text-zinc-500">
            SKU: {product.id}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            SSG + ISR (60s)
          </span>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
            Generated: {generationTime} UTC
          </span>
        </div>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="w-full h-80 sm:h-96 rounded-3xl bg-zinc-100 border border-zinc-200/80 shadow-xs relative overflow-hidden">
            <ProductImage
              src={product.images?.[0]}
              alt={product.name}
              fallbackLabel={product.brand}
              priority
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 text-xs font-semibold px-3 py-1 rounded-full bg-white/95 text-zinc-800 border border-zinc-200 shadow-xs">
                {product.badge}
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-500 flex items-center justify-between">
            <span>Live Stock Availability:</span>
            <span
              className={`font-mono font-semibold ${
                product.stock > 0 ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {product.stock > 0
                ? `${product.stock} units in stock`
                : "Out of stock"}
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
              <span>{product.brand}</span>
              <span>•</span>
              <Link
                href={`/categories/${encodeURIComponent(product.category)}`}
                className="text-zinc-600 hover:underline"
              >
                {product.category}
              </Link>
              {product.subCategory && (
                <>
                  <span>•</span>
                  <Link
                    href={`/categories/${encodeURIComponent(
                      product.category
                    )}/${encodeURIComponent(product.subCategory)}`}
                    className="text-zinc-400 font-mono lowercase hover:underline"
                  >
                    {product.subCategory}
                  </Link>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1 text-xs">
              <div className="flex items-center gap-1 text-amber-500 font-bold">
                <span>★</span>
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-zinc-400 font-normal">
                  ({product.numReviews} reviews)
                </span>
              </div>
              <span className="text-zinc-300">•</span>
              <span
                className={`font-semibold flex items-center gap-1 ${
                  product.stock > 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.stock > 0 ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {product.stock > 0 ? "Ready to ship" : "Currently unavailable"}
              </span>
            </div>

            <div className="pt-3 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-zinc-950">
                {product.formattedPrice}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-zinc-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <p className="text-sm text-zinc-600 leading-relaxed pt-2">
              {product.description}
            </p>
          </div>

          <ProductPurchaseControls
            productId={product.id}
            productName={product.name}
            price={product.price}
            formattedPrice={product.formattedPrice}
            image={product.images?.[0] || "/images/products/headphones-1.jpg"}
            stock={product.stock}
            variants={variants}
          />

          <div className="pt-2 space-y-3">
            <ProductAccordion
              title="Technical Specifications & Materials"
              badge="Server Content"
              defaultOpen={true}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specs.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-white border border-zinc-200"
                  >
                    <span className="block text-[10px] text-zinc-400 uppercase font-semibold">
                      {s.label}
                    </span>
                    <span className="block text-xs font-bold text-zinc-900 mt-0.5">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </ProductAccordion>

            <ProductAccordion
              title="Cash on Delivery & 7-Day Returns"
              badge="Store Policy"
              defaultOpen={false}
            >
              <div className="space-y-2 text-zinc-600 text-xs">
                <p>
                  <strong>Pay on Delivery:</strong> All orders support Cash on Delivery with complimentary shipping above $250.
                </p>
                <p>
                  <strong>7-Day Return Window:</strong> Delivered items can be returned within 7 days of delivery from your order details page.
                </p>
              </div>
            </ProductAccordion>
          </div>
        </div>
      </div>

      {/* Verified Customer Reviews inside Suspense Boundary */}
      <Suspense fallback={<ReviewsSectionFallback />}>
        <ProductReviewsSection
          productId={product.id}
          averageRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      {/* Related Products inside Suspense Boundary */}
      <div className="pt-6 border-t border-zinc-200">
        <Suspense fallback={<RelatedProductsFallback />}>
          <SlowRelatedProducts
            category={product.category}
            subCategory={product.subCategory}
            currentProductId={product.id}
          />
        </Suspense>
      </div>
    </div>
  );
}
