import {
  listProducts as listProductsFromDb,
  getProductById as getProductByIdFromDb,
  getCachedProductsListing,
  getCachedProductById,
} from "@/lib/services/product.service";
import type { Product, ProductsResponse } from "@/types/product";

export interface FetchProductsParams {
  category?: string;
  subCategory?: string;
  brand?: string;
  search?: string;
  sort?: string;
  page?: number | string;
  limit?: number | string;
  minPrice?: number;
  maxPrice?: number;
  revalidate?: number;
}

export async function getProducts(
  params: FetchProductsParams = {}
): Promise<ProductsResponse> {
  if (
    !params.category &&
    !params.subCategory &&
    !params.brand &&
    !params.search &&
    !params.sort &&
    !params.minPrice &&
    !params.maxPrice &&
    (!params.page || Number(params.page) === 1) &&
    Number(params.limit || 12) === 12
  ) {
    return getCachedProductsListing(12);
  }

  return listProductsFromDb({
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    search: params.search,
    sort: params.sort,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    page: Number(params.page) || 1,
    limit: Number(params.limit) || 12,
  });
}

export async function getProductById(id: string): Promise<Product | null> {
  return getCachedProductById(id);
}

export { getProductByIdFromDb };
