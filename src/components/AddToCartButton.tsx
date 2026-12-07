"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Check } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price: number;
  image?: string;
  variant?: string;
  quantity?: number;
  stock?: number;
  formattedPrice?: string;
  disabled?: boolean;
}

export default function AddToCartButton({
  productId,
  productName,
  price,
  image = "/images/products/headphones-1.jpg",
  variant = "Standard Edition",
  quantity = 1,
  stock = 99,
  formattedPrice,
  disabled = false,
}: AddToCartButtonProps) {
  const { addItem } = useCartActions();
  const [isAdded, setIsAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const isOutOfStock = disabled || stock <= 0;

  const handleClick = async () => {
    if (isOutOfStock || isAdding) return;

    setIsAdding(true);
    try {
      await addItem({
        productId,
        name: productName,
        price,
        image,
        variant,
        quantity,
        stock,
      });
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2500);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isOutOfStock || isAdding}
        className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm transition-all duration-200 active:scale-[0.98] shadow-sm flex items-center justify-center gap-2 ${
          isOutOfStock
            ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
            : isAdded
            ? "bg-emerald-600 text-white cursor-pointer"
            : "bg-zinc-950 hover:bg-zinc-800 text-white cursor-pointer"
        }`}
      >
        {isAdding ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Adding to Cart...</span>
          </>
        ) : isOutOfStock ? (
          <span>Out of Stock</span>
        ) : isAdded ? (
          <>
            <Check className="w-4 h-4" />
            <span>Added to Cart!</span>
          </>
        ) : (
          <>
            <ShoppingBag className="w-4 h-4" />
            <span>
              Add {quantity > 1 ? `${quantity} ` : ""}to Cart •{" "}
              {formattedPrice || `$${price.toFixed(2)}`}
            </span>
          </>
        )}
      </button>

      {isAdded && (
        <div className="flex items-center justify-between text-xs text-emerald-700 font-medium px-1">
          <span>
            Added &quot;{productName}&quot; ({variant}) to your cart.
          </span>
          <Link href="/cart" className="font-bold underline hover:text-emerald-900">
            View Cart →
          </Link>
        </div>
      )}
    </div>
  );
}
