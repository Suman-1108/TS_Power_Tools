export interface GalleryCategory {
  id: number | string;
  name: string;
  slug: string;
  description?: string;
  isActive?: boolean;
  itemCount?: number;
}

export interface GalleryItem {
  id: number | string;
  title: string;
  caption?: string;
  imageUrl: string;
  categoryId: number | string;
  categoryName?: string;
  categorySlug?: string;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  categoryId?: number | string;
  search?: string;
}
