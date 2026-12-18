export type ProductAvailabilityStatus =
  | 'In Stock'
  | 'Out of Stock'
  | 'On Order'
  | 'Limited Stock';

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface ProductImage {
  id?: number | string;
  url: string;
  altText?: string;
  isPrimary?: boolean;
}

export interface Product {
  id: number | string;
  name: string;
  slug: string;
  description: string;
  model: string;
  categoryId: number | string;
  categoryName?: string;
  categorySlug?: string;
  brandId: number | string;
  brandName?: string;
  brandSlug?: string;
  brandLogoUrl?: string | null;
  specifications: ProductSpecification[] | Record<string, string>;
  images: ProductImage[] | string[];
  featured: boolean;
  availabilityStatus: ProductAvailabilityStatus;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  categoryId?: number | string;
  brand?: string;
  brandId?: number | string;
  featured?: boolean;
  availabilityStatus?: string;
  isActive?: boolean;
  sort?: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
}
