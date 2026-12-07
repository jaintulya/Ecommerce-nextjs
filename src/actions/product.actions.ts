"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireActionAdmin } from "@/lib/auth-helpers";
import {
  productSchema,
  ActionState,
  formatZodErrors,
} from "@/lib/validations/product";
import {
  createProduct,
  updateProduct,
  deleteOrArchiveProduct,
  getProductById,
} from "@/lib/services/product.service";

function revalidateProductCatalog(productId?: string) {
  updateTag("products");
  if (productId) {
    updateTag(`product-${productId}`);
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/categories/[...slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  void _prevState;

  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
      timestamp: new Date().toISOString(),
    };
  }

  const priceRaw = formData.get("price")?.toString() || "";
  const stockRaw = formData.get("stock")?.toString() || "";

  const rawData = {
    name: formData.get("name")?.toString() || "",
    description: formData.get("description")?.toString() || "",
    price: parseFloat(priceRaw),
    category: formData.get("category")?.toString() || "",
    subCategory: formData.get("subCategory")?.toString() || "general",
    stock: parseInt(stockRaw, 10),
    imageUrl:
      formData.get("imageUrl")?.toString() ||
      "/images/products/headphones-1.jpg",
    brand: formData.get("brand")?.toString() || "Nova Studio",
    badge: formData.get("badge")?.toString() || "New Arrival",
    variantsText: formData.get("variantsText")?.toString() || undefined,
  };

  const validated = productSchema.safeParse(rawData);
  if (!validated.success) {
    const fieldErrors = formatZodErrors(validated.error);
    return {
      success: false,
      message: "Validation failed. Please correct the highlighted errors.",
      errors: fieldErrors,
      fieldErrors,
      data: {
        name: rawData.name,
        description: rawData.description,
        price: Number.isNaN(rawData.price) ? undefined : rawData.price,
        category: rawData.category,
        subCategory: rawData.subCategory,
        stock: Number.isNaN(rawData.stock) ? undefined : rawData.stock,
        imageUrl: rawData.imageUrl,
        brand: rawData.brand,
        badge: rawData.badge,
      },
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const createdProduct = await createProduct(validated.data);
    revalidateProductCatalog(createdProduct.id);

    return {
      success: true,
      message: `Product "${createdProduct.name}" created with ID: ${createdProduct.id}`,
      data: createdProduct,
      productId: createdProduct.id,
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product. Please verify all inputs and retry.",
      timestamp: new Date().toISOString(),
    };
  }
}

export async function updateProductAction(
  productId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  void _prevState;

  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
      timestamp: new Date().toISOString(),
    };
  }

  const existing = await getProductById(productId, { includeInactive: true });
  if (!existing) {
    return {
      success: false,
      message: `Product '${productId}' could not be located.`,
      timestamp: new Date().toISOString(),
    };
  }

  const priceRaw = formData.get("price")?.toString() || "";
  const stockRaw = formData.get("stock")?.toString() || "";
  const isActiveRaw = formData.get("isActive")?.toString();

  const rawData = {
    name: formData.get("name")?.toString() || "",
    description: formData.get("description")?.toString() || "",
    price: parseFloat(priceRaw),
    category: formData.get("category")?.toString() || "",
    subCategory:
      formData.get("subCategory")?.toString() ||
      existing.subCategory ||
      "general",
    stock: parseInt(stockRaw, 10),
    imageUrl:
      formData.get("imageUrl")?.toString() || existing.images[0] || "",
    brand: formData.get("brand")?.toString() || existing.brand || "Nova Studio",
    badge: formData.get("badge")?.toString() || existing.badge || "Curated",
    variantsText: formData.get("variantsText")?.toString() || undefined,
  };

  const validated = productSchema.safeParse(rawData);
  if (!validated.success) {
    const fieldErrors = formatZodErrors(validated.error);
    return {
      success: false,
      message: "Validation failed. Please correct the highlighted errors.",
      errors: fieldErrors,
      fieldErrors,
      data: {
        name: rawData.name,
        description: rawData.description,
        price: Number.isNaN(rawData.price) ? undefined : rawData.price,
        category: rawData.category,
        subCategory: rawData.subCategory,
        stock: Number.isNaN(rawData.stock) ? undefined : rawData.stock,
        imageUrl: rawData.imageUrl,
        brand: rawData.brand,
        badge: rawData.badge,
      },
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const updatedProduct = await updateProduct(productId, {
      ...validated.data,
      isActive:
        isActiveRaw !== undefined ? isActiveRaw === "true" : existing.isActive,
    });

    if (!updatedProduct) {
      return {
        success: false,
        message: "Failed to update product in database.",
        timestamp: new Date().toISOString(),
      };
    }

    revalidateProductCatalog(updatedProduct.id);

    return {
      success: true,
      message: `Product "${updatedProduct.name}" updated successfully.`,
      data: updatedProduct,
      productId: updatedProduct.id,
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product. Please try again.",
      timestamp: new Date().toISOString(),
    };
  }
}

export async function deleteProductAction(
  productId: string,
  _prevState?: ActionState,
  _formData?: FormData
): Promise<ActionState> {
  void _prevState;
  void _formData;

  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return {
      success: false,
      message: auth.message,
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const result = await deleteOrArchiveProduct(productId);
    if (!result.deleted || !result.product) {
      return {
        success: false,
        message: `Product '${productId}' does not exist or was already removed.`,
        timestamp: new Date().toISOString(),
      };
    }

    revalidateProductCatalog(result.product.id);

    return {
      success: true,
      message: result.softDeleted
        ? `Product "${result.product.name}" has existing orders, so it was archived (hidden from storefront).`
        : `Product "${result.product.name}" has been permanently deleted.`,
      productId: result.product.id,
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      success: false,
      message: "Unable to delete product. Please try again.",
      timestamp: new Date().toISOString(),
    };
  }
}

export async function toggleProductActiveAction(
  productId: string,
  isActive: boolean
): Promise<ActionState> {
  const auth = await requireActionAdmin();
  if (!auth.ok) {
    return { success: false, message: auth.message };
  }

  try {
    const updated = await updateProduct(productId, { isActive });
    if (!updated) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductCatalog(updated.id);
    return {
      success: true,
      message: updated.isActive
        ? `"${updated.name}" is now active on the storefront.`
        : `"${updated.name}" is now hidden from the storefront.`,
    };
  } catch {
    return { success: false, message: "Failed to update product status." };
  }
}
