export interface Category {
  id: number | string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string | null;
  isActive: boolean;
  productCount?: number;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}
