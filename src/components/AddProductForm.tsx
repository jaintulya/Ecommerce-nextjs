"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productSchema,
  ProductFormValues,
  ActionState,
  initialActionState,
} from "@/lib/validations/product";
import { createProductAction } from "@/actions/product.actions";

export default function AddProductForm() {
  const [isPending, startTransition] = useTransition();
  const [actionResult, setActionResult] = useState<ActionState>(initialActionState);

  // Requirement 6: React Hook Form integrated with shared Zod validation schema
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 199,
      category: "electronics",
      subCategory: "earphone",
      stock: 25,
      imageUrl: "/images/products/headphones-1.jpg",
      brand: "Nova Acoustics",
      badge: "New Arrival",
      variantsText: "Standard Edition, Signature Finish",
    },
  });

  // Handle form submission via Server Action inside transition (Requirement 6)
  const onSubmit = (data: ProductFormValues) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", String(data.price));
      formData.append("category", data.category);
      formData.append("subCategory", data.subCategory || "general");
      formData.append("stock", String(data.stock));
      formData.append("imageUrl", data.imageUrl);
      formData.append("brand", data.brand || "Nova Studio");
      formData.append("badge", data.badge || "Curated");
      if (data.variantsText) {
        formData.append("variantsText", data.variantsText);
      }

      const result = await createProductAction(initialActionState, formData);
      setActionResult(result);

      if (result.success) {
        reset();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Success Notification Alert */}
      {actionResult.success && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in duration-300"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              ✓
            </span>
            <div>
              <p className="font-bold text-sm">Product Created Successfully</p>
              <p className="text-xs text-emerald-700">{actionResult.message}</p>
            </div>
          </div>

          {actionResult.productId && (
            <Link
              href={`/products/${actionResult.productId}`}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0 transition"
            >
              View in Store →
            </Link>
          )}
        </div>
      )}

      {/* Failure / Authorization Error Alert */}
      {!actionResult.success && actionResult.message && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 shadow-xs animate-in fade-in duration-300"
        >
          <span className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
            ✕
          </span>
          <div>
            <p className="font-bold text-sm">Submission Failed</p>
            <p className="text-xs text-rose-700 mt-0.5">{actionResult.message}</p>
          </div>
        </div>
      )}

      {/* Product Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-zinc-200 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Product Name (Required) */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="name"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Product Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="name"
              {...register("name")}
              type="text"
              placeholder="e.g. Studio Horizon Wireless Headphones"
              aria-invalid={!!errors.name || !!actionResult.errors?.name}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                errors.name || actionResult.errors?.name
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {/* Field-level error */}
            {(errors.name || actionResult.errors?.name) && (
              <p id="name-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.name?.message || actionResult.errors?.name?.[0]}
              </p>
            )}
          </div>

          {/* Brand */}
          <div className="space-y-1.5">
            <label
              htmlFor="brand"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Brand / Manufacturer
            </label>
            <input
              id="brand"
              {...register("brand")}
              type="text"
              placeholder="e.g. Nova Acoustics"
              aria-invalid={!!errors.brand || !!actionResult.errors?.brand}
              aria-describedby={errors.brand || actionResult.errors?.brand ? "brand-error" : undefined}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none"
            />
            {(errors.brand || actionResult.errors?.brand) && (
              <p id="brand-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.brand?.message || actionResult.errors?.brand?.[0]}
              </p>
            )}
          </div>

          {/* Badge */}
          <div className="space-y-1.5">
            <label
              htmlFor="badge"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Catalog Badge
            </label>
            <select
              id="badge"
              {...register("badge")}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none cursor-pointer"
            >
              <option value="New Arrival">New Arrival</option>
              <option value="Best Seller">Best Seller</option>
              <option value="Limited Edition">Limited Edition</option>
              <option value="Curated">Curated</option>
            </select>
          </div>

          {/* Category (Required) */}
          <div className="space-y-1.5">
            <label
              htmlFor="category"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Department / Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="category"
              {...register("category")}
              aria-invalid={!!errors.category || !!actionResult.errors?.category}
              aria-describedby={errors.category || actionResult.errors?.category ? "category-error" : undefined}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none cursor-pointer"
            >
              <option value="electronics">Electronics</option>
              <option value="living">Living & Decor</option>
              <option value="workspace">Workspace & Office</option>
            </select>
            {(errors.category || actionResult.errors?.category) && (
              <p id="category-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.category?.message || actionResult.errors?.category?.[0]}
              </p>
            )}
          </div>

          {/* Subcategory */}
          <div className="space-y-1.5">
            <label
              htmlFor="subCategory"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Subcategory
            </label>
            <input
              id="subCategory"
              {...register("subCategory")}
              type="text"
              placeholder="e.g. earphone, smartwatch, mobile"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none"
            />
          </div>

          {/* Price (Required) */}
          <div className="space-y-1.5">
            <label
              htmlFor="price"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Unit Price (USD $) <span className="text-rose-500">*</span>
            </label>
            <input
              id="price"
              {...register("price", { valueAsNumber: true })}
              type="number"
              step="0.01"
              placeholder="199.00"
              aria-invalid={!!errors.price || !!actionResult.errors?.price}
              aria-describedby={errors.price || actionResult.errors?.price ? "price-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                errors.price || actionResult.errors?.price
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {(errors.price || actionResult.errors?.price) && (
              <p id="price-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.price?.message || actionResult.errors?.price?.[0]}
              </p>
            )}
          </div>

          {/* Stock Quantity (Required) */}
          <div className="space-y-1.5">
            <label
              htmlFor="stock"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Inventory Stock Quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="stock"
              {...register("stock", { valueAsNumber: true })}
              type="number"
              step="1"
              placeholder="25"
              aria-invalid={!!errors.stock || !!actionResult.errors?.stock}
              aria-describedby={errors.stock || actionResult.errors?.stock ? "stock-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                errors.stock || actionResult.errors?.stock
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {(errors.stock || actionResult.errors?.stock) && (
              <p id="stock-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.stock?.message || actionResult.errors?.stock?.[0]}
              </p>
            )}
          </div>

          {/* Image URL (Required) */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="imageUrl"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Image URL / Path <span className="text-rose-500">*</span>
            </label>
            <input
              id="imageUrl"
              {...register("imageUrl")}
              type="text"
              placeholder="/images/products/headphones-1.jpg or https://..."
              aria-invalid={!!errors.imageUrl || !!actionResult.errors?.imageUrl}
              aria-describedby={errors.imageUrl || actionResult.errors?.imageUrl ? "imageUrl-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none ${
                errors.imageUrl || actionResult.errors?.imageUrl
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {(errors.imageUrl || actionResult.errors?.imageUrl) && (
              <p id="imageUrl-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.imageUrl?.message || actionResult.errors?.imageUrl?.[0]}
              </p>
            )}
          </div>

          {/* Variants (Optional comma-separated) */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="variantsText"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Variants (comma-separated)
            </label>
            <input
              id="variantsText"
              {...register("variantsText")}
              type="text"
              placeholder="Standard Edition, Signature Finish"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white text-sm transition focus:outline-none"
            />
          </div>

          {/* Description (Required) */}
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="description"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Product Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="description"
              {...register("description")}
              rows={4}
              placeholder="Describe materials, engineering specs, acoustic tuning, and design provenance..."
              aria-invalid={!!errors.description || !!actionResult.errors?.description}
              aria-describedby={errors.description || actionResult.errors?.description ? "description-error" : undefined}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none resize-none ${
                errors.description || actionResult.errors?.description
                  ? "border-rose-400 bg-rose-50/30 focus:border-rose-600"
                  : "border-zinc-300 bg-zinc-50/40 focus:border-zinc-950 focus:bg-white"
              }`}
            />
            {(errors.description || actionResult.errors?.description) && (
              <p id="description-error" role="alert" className="text-xs text-rose-600 font-medium">
                {errors.description?.message || actionResult.errors?.description?.[0]}
              </p>
            )}
          </div>
        </div>

        {/* Submit Action Buttons with Pending State (Requirement 5) */}
        <div className="pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-zinc-500 font-medium">
            <span className="text-rose-500">*</span> Indicates required form fields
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
                  <span>Processing Server Action...</span>
                </>
              ) : (
                <span>Create Product (Server Action)</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
