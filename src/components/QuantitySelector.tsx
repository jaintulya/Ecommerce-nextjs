"use client";

import { useState } from "react";

interface QuantitySelectorProps {
  initialQuantity?: number;
  maxStock?: number;
  onChange?: (quantity: number) => void;
}

export default function QuantitySelector({
  initialQuantity = 1,
  maxStock = 99,
  onChange,
}: QuantitySelectorProps) {
  const [quantity, setQuantity] = useState<number>(initialQuantity);

  const handleDecrease = () => {
    if (quantity > 1) {
      const newQty = quantity - 1;
      setQuantity(newQty);
      if (onChange) onChange(newQty);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxStock) {
      const newQty = quantity + 1;
      setQuantity(newQty);
      if (onChange) onChange(newQty);
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Quantity:
      </span>

      <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white p-1 shadow-xs">
        {/* Decrease Button (Disabled at 1 to prevent < 1) */}
        <button
          type="button"
          onClick={handleDecrease}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold text-zinc-700 hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          −
        </button>

        {/* Current Quantity Display (Requirement 3) */}
        <span className="w-12 text-center text-sm font-bold font-mono text-zinc-950">
          {quantity}
        </span>

        {/* Increase Button */}
        <button
          type="button"
          onClick={handleIncrease}
          disabled={quantity >= maxStock}
          aria-label="Increase quantity"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold text-zinc-700 hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
        >
          +
        </button>
      </div>
    </div>
  );
}
