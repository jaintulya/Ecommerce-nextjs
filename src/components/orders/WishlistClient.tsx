"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Trash2, ShoppingBag, Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useWishlistActions } from "@/hooks/useWishlistActions";
import { useCartActions } from "@/hooks/useCartActions";
import type { Product } from "@/types/product";
import ProductImage from "@/components/store/ProductImage";

interface WishlistClientProps {
  initialProducts: Product[];
}

export default function WishlistClient({
  initialProducts,
}: WishlistClientProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const { removeWishlistItem } = useWishlistActions();
  const { addItem } = useCartActions();

  const [fetchedProducts, setFetchedProducts] =
    useState<Product[]>(initialProducts);
  const [loadedKey, setLoadedKey] = useState<string>("");

  const missingIds = useMemo(
    () =>
      hasHydrated
        ? productIds.filter((id) => !fetchedProducts.some((p) => p.id === id))
        : [],
    [hasHydrated, productIds, fetchedProducts]
  );
  const missingKey = missingIds.join(",");

  useEffect(() => {
    if (!hasHydrated || missingIds.length === 0) return;

    let cancelled = false;
    Promise.all(
      missingIds.map((id) =>
        fetch(`/api/products/${encodeURIComponent(id)}`)
          .then((r) => (r.ok ? (r.json() as Promise<Product>) : null))
          .catch(() => null)
      )
    ).then((results) => {
      if (cancelled) return;
      const valid = results.filter((p): p is Product => p !== null);
      setFetchedProducts((prev) => {
        const merged = [...prev];
        for (const item of valid) {
          if (!merged.some((m) => m.id === item.id)) {
            merged.push(item);
          }
        }
        return merged;
      });
      setLoadedKey(missingKey);
    });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, missingIds, missingKey]);

  const loading =
    !hasHydrated || (missingIds.length > 0 && loadedKey !== missingKey);
  const visibleProducts = fetchedProducts.filter((p) =>
    productIds.includes(p.id)
  );

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-64 rounded-2xl bg-zinc-100" />
        ))}
      </div>
    );
  }

  if (visibleProducts.length === 0) {
    return (
      <div className="p-12 rounded-3xl bg-white border border-zinc-200 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
          <Heart className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-zinc-950">
          Your wishlist is empty
        </h2>
        <p className="text-xs text-zinc-500">
          Click the heart icon on any product card to save favorites here.
        </p>
        <Link
          href="/products"
          className="inline-block px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition"
        >
          Browse Products →
        </Link>
      </div>
    );
  }

  const handleMoveToCart = async (product: Product) => {
    if (product.stock <= 0) return;
    await addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || "/images/products/headphones-1.jpg",
      variant: product.variants?.[0]?.name || "Standard Edition",
      quantity: 1,
      stock: product.stock,
    });
    await removeWishlistItem(product.id);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {visibleProducts.map((product) => (
        <div
          key={product.id}
          className="rounded-2xl bg-white border border-zinc-200 p-4 flex flex-col justify-between shadow-2xs"
        >
          <div>
            <Link
              href={`/products/${product.id}`}
              className="relative block w-full h-40 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 mb-3"
            >
              <ProductImage
                src={product.images?.[0]}
                alt={product.name}
                fallbackLabel={product.brand}
                className="object-cover"
              />
            </Link>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              {product.brand} • {product.category}
            </p>
            <Link href={`/products/${product.id}`}>
              <h3 className="text-sm font-bold text-zinc-950 mt-1 line-clamp-1 hover:underline">
                {product.name}
              </h3>
            </Link>
            <p className="text-sm font-extrabold text-zinc-900 mt-2">
              {product.formattedPrice}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center gap-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => void handleMoveToCart(product)}
              className="flex-1 py-2 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.stock > 0 ? "Move to Cart" : "Out of Stock"}</span>
            </button>
            <button
              type="button"
              onClick={() => void removeWishlistItem(product.id)}
              aria-label={`Remove ${product.name} from wishlist`}
              className="p-2 rounded-xl border border-zinc-200 hover:bg-rose-50 hover:text-rose-600 text-zinc-500 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
