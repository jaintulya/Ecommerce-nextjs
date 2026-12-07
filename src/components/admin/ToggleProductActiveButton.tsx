"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleProductActiveAction } from "@/actions/product.actions";

interface ToggleProductActiveButtonProps {
  productId: string;
  isActive: boolean;
}

export default function ToggleProductActiveButton({
  productId,
  isActive,
}: ToggleProductActiveButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleProductActiveAction(productId, !isActive);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer disabled:opacity-50 ${
        isActive
          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
          : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
      }`}
    >
      {isPending ? "..." : isActive ? "Active" : "Archived"}
    </button>
  );
}
