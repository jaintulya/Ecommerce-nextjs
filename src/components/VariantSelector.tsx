"use client";

import { useState } from "react";
import { ProductVariant } from "@/types/product";

interface VariantSelectorProps {
  variants: ProductVariant[];
  onSelectVariant?: (variant: ProductVariant) => void;
}

export default function VariantSelector({
  variants,
  onSelectVariant,
}: VariantSelectorProps) {
  const [selectedId, setSelectedId] = useState<string>(
    variants[0]?.id || ""
  );

  const selectedVariant = variants.find((v) => v.id === selectedId) || variants[0];

  const handleSelect = (variant: ProductVariant) => {
    setSelectedId(variant.id);
    if (onSelectVariant) {
      onSelectVariant(variant);
    }
  };

  if (!variants || variants.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Label and Active Variant Name (Requirement 2) */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold uppercase tracking-wider text-zinc-500">
          Finish / Variant:
        </span>
        <span className="font-bold text-zinc-950 font-mono">
          {selectedVariant ? selectedVariant.name : "None Selected"}
        </span>
      </div>

      {/* Variant Pills / Swatches */}
      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedId;

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => handleSelect(variant)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                isSelected
                  ? "border-zinc-950 bg-zinc-950 text-white shadow-xs"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              {variant.colorCode && (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: variant.colorCode }}
                />
              )}
              <span>{variant.name}</span>
              {!variant.inStock && (
                <span
                  className={`text-[10px] ml-1 px-1.5 py-0.2 rounded font-normal ${
                    isSelected ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  Sold out
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected SKU Indicator */}
      {selectedVariant && (
        <p className="text-[11px] text-zinc-400 font-mono">
          Selected SKU: {selectedVariant.sku} •{" "}
          <span className={selectedVariant.inStock ? "text-emerald-600 font-sans" : "text-amber-600 font-sans"}>
            {selectedVariant.inStock ? "In Stock" : "Backorder Available"}
          </span>
        </p>
      )}
    </div>
  );
}
