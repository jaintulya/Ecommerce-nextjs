"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { initialActionState } from "@/lib/validations/product";
import { updateProductAction } from "@/actions/product.actions";

interface EditProductFormProps {
  product: Product;
}

export default function EditProductForm({ product }: EditProductFormProps) {
  // Requirement 3: Bind the product identifier to the update Server Action
  const updateActionWithId = updateProductAction.bind(null, product.id);

  // Requirement 2 & 5: useActionState for form submission, pending state, and structured results
  const [state, formAction, isPending] = useActionState(
    updateActionWithId,
    initialActionState
  );

  // In case of error, preserve submitted values, else use current product values (Requirement 1 & 3)
  const submittedData = (state.data && typeof state.data === "object" ? state.data : {}) as Record<string, unknown>;

  const currentValues = {
    name: String(submittedData.name ?? product.name ?? ""),
    description: String(submittedData.description ?? product.description ?? ""),
    price: Number(submittedData.price ?? product.price ?? 0),
    category: String(submittedData.category ?? product.category ?? "electronics"),
    subCategory: String(submittedData.subCategory ?? product.subCategory ?? "general"),
    stock: Number(submittedData.stock ?? product.stock ?? 0),
    imageUrl: String(submittedData.imageUrl ?? (product.images?.[0] || "/images/products/headphones-1.jpg")),
    brand: String(submittedData.brand ?? product.brand ?? "Nova Studio"),
    badge: String(submittedData.badge ?? product.badge ?? "Curated"),
  };

  return (
    <div className="space-y-6">
      {/* Success Notification Alert */}
      {state.success && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in duration-300"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              ✓
            </span>
            <div>
              <p className="font-bold text-sm">Product Updated Successfully</p>
              <p className="text-xs text-emerald-700">{state.message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/products/${product.id}`}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0 transition"
            >
              View in Store →
            </Link>
            <Link
              href="/admin/products"
              className="px-3.5 py-1.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-100 text-emerald-900 text-xs font-semibold shrink-0 transition"
            >
              Admin Products
            </Link>
          </div>
        </div>
      )}

      {/* Failure / Authorization Error Alert */}
      {!state.success && state.message && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 shadow-xs animate-in fade-in duration-300"
        >
          <span className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
            ✕
          </span>
          <div>
            <p className="font-bold text-sm">Update Failed</p>
            <p className="text-xs text-rose-700 mt-0.5">{state.message}</p>
          </div>
        </div>
      )}

      {/* Native Form calling the bound Server Action */}
      <form
        action={formAction}
        noValidate
        className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-zinc-200 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Product Name */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="edit-name"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Product Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-name"
              name="name"
              type="text"
              defaultValue={currentValues.name}
              aria-invalid={!!state.errors?.name}
              aria-describedby={state.errors?.name ? "edit-name-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                state.errors?.name
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {state.errors?.name && (
              <p id="edit-name-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.name[0]}
              </p>
            )}
          </div>

          {/* Brand */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-brand"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Brand / Manufacturer <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-brand"
              name="brand"
              type="text"
              defaultValue={currentValues.brand}
              aria-invalid={!!state.errors?.brand}
              aria-describedby={state.errors?.brand ? "edit-brand-error" : undefined}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none"
            />
            {state.errors?.brand && (
              <p id="edit-brand-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.brand[0]}
              </p>
            )}
          </div>

          {/* Badge */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-badge"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Catalog Badge
            </label>
            <select
              id="edit-badge"
              name="badge"
              defaultValue={currentValues.badge}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none cursor-pointer"
            >
              <option value="New Arrival">New Arrival</option>
              <option value="Best Seller">Best Seller</option>
              <option value="Limited Edition">Limited Edition</option>
              <option value="Curated">Curated</option>
            </select>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-category"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Department / Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="edit-category"
              name="category"
              defaultValue={currentValues.category}
              aria-invalid={!!state.errors?.category}
              aria-describedby={state.errors?.category ? "edit-category-error" : undefined}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none cursor-pointer"
            >
              <option value="electronics">Electronics</option>
              <option value="living">Living & Decor</option>
              <option value="workspace">Workspace & Office</option>
            </select>
            {state.errors?.category && (
              <p id="edit-category-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.category[0]}
              </p>
            )}
          </div>

          {/* SubCategory */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-subCategory"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Subcategory
            </label>
            <input
              id="edit-subCategory"
              name="subCategory"
              type="text"
              defaultValue={currentValues.subCategory}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none"
            />
          </div>

          {/* Price */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-price"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Unit Price (USD $) <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-price"
              name="price"
              type="number"
              step="0.01"
              defaultValue={currentValues.price}
              aria-invalid={!!state.errors?.price}
              aria-describedby={state.errors?.price ? "edit-price-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                state.errors?.price
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {state.errors?.price && (
              <p id="edit-price-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.price[0]}
              </p>
            )}
          </div>

          {/* Stock */}
          <div className="space-y-1.5">
            <label
              htmlFor="edit-stock"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Inventory Stock Quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-stock"
              name="stock"
              type="number"
              step="1"
              defaultValue={currentValues.stock}
              aria-invalid={!!state.errors?.stock}
              aria-describedby={state.errors?.stock ? "edit-stock-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                state.errors?.stock
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {state.errors?.stock && (
              <p id="edit-stock-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.stock[0]}
              </p>
            )}
          </div>

          {/* Image URL */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="edit-imageUrl"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Image URL / Path <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-imageUrl"
              name="imageUrl"
              type="text"
              defaultValue={currentValues.imageUrl}
              aria-invalid={!!state.errors?.imageUrl}
              aria-describedby={state.errors?.imageUrl ? "edit-imageUrl-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                state.errors?.imageUrl
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {state.errors?.imageUrl && (
              <p id="edit-imageUrl-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.imageUrl[0]}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="edit-description"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Product Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="edit-description"
              name="description"
              rows={4}
              defaultValue={currentValues.description}
              aria-invalid={!!state.errors?.description}
              aria-describedby={state.errors?.description ? "edit-description-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none resize-none ${
                state.errors?.description
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {state.errors?.description && (
              <p id="edit-description-error" role="alert" className="text-xs text-rose-600 font-medium">
                {state.errors.description[0]}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls with Pending State (Requirement 5) */}
        <div className="pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-zinc-500 font-mono">
            Updating Product Identifier: <strong>{product.id}</strong>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href="/admin/products"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold text-center transition"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {isPending ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving Updates...</span>
                </>
              ) : (
                <span>Save Changes (Server Action)</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
