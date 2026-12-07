export interface ProductVariant {
  id: string;
  name: string;
  colorCode?: string;
  sku: string;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  mongoId?: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  formattedPrice: string;
  brand: string;
  category: string;
  subCategory?: string;
  rating: number;
  numReviews: number;
  reviewCount: number;
  stock: number;
  images: string[];
  badge?: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProductFacets {
  categories: string[];
  subCategories: string[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: PaginationMeta;
  facets?: ProductFacets;
}
