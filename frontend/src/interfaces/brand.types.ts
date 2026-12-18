export interface Brand {
  id: number | string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  isActive: boolean;
  productCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}
