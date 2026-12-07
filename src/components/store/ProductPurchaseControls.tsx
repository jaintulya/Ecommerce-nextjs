"use client";

import { useState } from "react";
import type { ProductVariant } from "@/types/product";
import VariantSelector from "@/components/VariantSelector";
import QuantitySelector from "@/components/QuantitySelector";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistToggleButton from "@/components/store/WishlistToggleButton";

interface ProductPurchaseControlsProps {
  productId: string;
  productName: string;
  price: number;
  formattedPrice: string;
  image: string;
  stock: number;
  variants: ProductVariant[];
}

export default function ProductPurchaseControls({
  productId,
  productName,
  price,
  formattedPrice,
  image,
  stock,
  variants,
}: ProductPurchaseControlsProps) {
  const defaultVariant =
    variants.find((v) => v.inStock)?.name ||
    variants[0]?.name ||
    "Standard Edition";

  const [selectedVariant, setSelectedVariant] = useState<string>(defaultVariant);
  const [quantity, setQuantity] = useState<number>(1);

  return (
    <div className="border-t border-zinc-200 pt-6 space-y-5">
      <VariantSelector
        variants={variants}
        onSelectVariant={(variant) => setSelectedVariant(variant.name)}
      />

      <QuantitySelector
        initialQuantity={1}
        maxStock={Math.max(1, stock)}
        onChange={(qty) => setQuantity(qty)}
      />

      <div className="space-y-3 pt-1">
        <AddToCartButton
          productId={productId}
          productName={productName}
          price={price}
          formattedPrice={formattedPrice}
          image={image}
          variant={selectedVariant}
          quantity={quantity}
          stock={stock}
          disabled={stock <= 0}
        />

        <WishlistToggleButton
          productId={productId}
          productName={productName}
          variant="button"
        />
      </div>
    </div>
  );
}
