import mongoose, { Schema, Model, Document, Types } from "mongoose";
import type { ProductVariant, ProductSpec } from "@/types/product";

export interface IProduct extends Document {
  _id: Types.ObjectId;
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  brand: string;
  category: string;
  subCategory?: string;
  images: string[];
  badge?: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  stock: number;
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<ProductVariant>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    colorCode: { type: String },
    sku: { type: String, required: true },
    inStock: { type: Boolean, default: true },
  },
  { _id: false }
);

const SpecSchema = new Schema<ProductSpec>(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
      default: "Nova Studio",
    },
    category: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    subCategory: {
      type: String,
      lowercase: true,
      trim: true,
      default: "general",
    },
    images: {
      type: [String],
      default: ["/images/products/headphones-1.jpg"],
    },
    badge: {
      type: String,
      trim: true,
    },
    variants: {
      type: [VariantSchema],
      default: [],
    },
    specs: {
      type: [SpecSchema],
      default: [],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, subCategory: 1, isActive: 1 });
ProductSchema.index({ brand: 1, isActive: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ rating: -1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ name: "text", description: "text", brand: "text" });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
