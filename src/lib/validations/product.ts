import { z } from "zod";
import { Product } from "@/types/product";

export type { ActionState } from "./common";
export { initialActionState, formatZodErrors } from "./common";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(150, "Product name cannot exceed 150 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description cannot exceed 2,000 characters"),
  price: z
    .number({ message: "Price must be a valid number" })
    .gt(0, "Price must be greater than $0.00")
    .max(100000, "Price cannot exceed $100,000"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required and must be at least 2 characters"),
  subCategory: z.string().trim().optional(),
  stock: z
    .number({ message: "Stock must be a valid integer" })
    .int("Stock quantity must be an integer")
    .min(0, "Stock cannot be negative"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Product image URL is required")
    .refine(
      (val) =>
        val.startsWith("http://") ||
        val.startsWith("https://") ||
        val.startsWith("/"),
      "Must be a valid web URL (https://) or internal path (/images/...)"
    ),
  brand: z
    .string()
    .trim()
    .min(2, "Brand must be at least 2 characters")
    .optional(),
  badge: z.string().trim().optional(),
  variantsText: z.string().trim().optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
export type ProductActionData = Record<string, string | number | undefined> | Product;
