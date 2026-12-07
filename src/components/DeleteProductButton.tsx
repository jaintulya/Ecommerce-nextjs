"use client";

import { useState, useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { initialActionState } from "@/lib/validations/product";
import { deleteProductAction } from "@/actions/product.actions";

interface DeleteProductButtonProps {
  productId: string;
  productName: string;
  redirectAfterDelete?: boolean;
}

export default function DeleteProductButton({
  productId,
  productName,
  redirectAfterDelete = false,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);

  const deleteActionWithId = deleteProductAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState(
    deleteActionWithId,
    initialActionState
  );

  useEffect(() => {
    if (state.success) {
      if (redirectAfterDelete) {
        const timer = setTimeout(() => {
          router.push("/admin/products");
        }, 900);
        return () => clearTimeout(timer);
      } else {
        router.refresh();
      }
    }
  }, [state.success, redirectAfterDelete, router]);

  if (state.success) {
    return (
      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
        <span>✓</span>
        <span>Removed</span>
      </span>
    );
  }

  return (
    <div className="inline-block">
      {!isConfirming ? (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          title={`Delete ${productName}`}
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
        >
          Delete
        </button>
      ) : (
        <div className="inline-flex items-center gap-1.5 p-1 bg-rose-50 border border-rose-200 rounded-xl">
          <form action={formAction}>
            <button
              type="submit"
              disabled={isPending}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition disabled:opacity-50 cursor-pointer flex items-center gap-1"
            >
              {isPending ? "..." : "Confirm"}
            </button>
          </form>

          <button
            type="button"
            disabled={isPending}
            onClick={() => setIsConfirming(false)}
            className="px-2 py-1 rounded-lg text-xs text-zinc-600 hover:text-zinc-900 transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {!state.success && state.message && (
        <div role="alert" className="text-[11px] text-rose-600 font-medium mt-1">
          {state.message}
        </div>
      )}
    </div>
  );
}
