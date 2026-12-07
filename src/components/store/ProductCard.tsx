import Link from "next/link";
import type { Product } from "@/types/product";
import ProductImage from "@/components/store/ProductImage";
import WishlistToggleButton from "@/components/store/WishlistToggleButton";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="store-card rounded-2xl p-4 flex flex-col justify-between bg-white border border-zinc-200/80 hover:border-zinc-300 shadow-2xs hover:shadow-sm transition">
      <div>
        <div className="relative w-full h-44 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/60 mb-3.5">
          <Link href={`/products/${product.id}`} className="block w-full h-full">
            <ProductImage
              src={product.images?.[0]}
              alt={product.name}
              fallbackLabel={product.brand}
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </Link>

          {product.badge && (
            <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/95 text-zinc-800 border border-zinc-200 shadow-xs">
              {product.badge}
            </span>
          )}

          <div className="absolute top-2.5 right-2.5">
            <WishlistToggleButton
              productId={product.id}
              productName={product.name}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          <span className="truncate">{product.brand}</span>
          <span>•</span>
          <span className="truncate">{product.category}</span>
          {product.subCategory && (
            <>
              <span>•</span>
              <span className="lowercase font-mono text-zinc-400 truncate">
                {product.subCategory}
              </span>
            </>
          )}
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="text-sm font-bold text-zinc-900 mt-1 line-clamp-1 hover:text-zinc-600 transition">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-zinc-500 mt-1 line-clamp-2 min-h-[2rem]">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-3 text-xs">
          <div className="flex items-center gap-1 text-amber-500 font-bold">
            <span>★ {product.rating.toFixed(1)}</span>
            <span className="text-zinc-400 font-normal">
              ({product.numReviews})
            </span>
          </div>
          <span
            className={`text-[11px] font-semibold ${
              product.stock > 0 ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-zinc-100 flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-bold text-zinc-950">
            {product.formattedPrice}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-zinc-400 line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>
        <Link
          href={`/products/${product.id}`}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white transition active:scale-95 shadow-xs"
        >
          Details →
        </Link>
      </div>
    </div>
  );
}
