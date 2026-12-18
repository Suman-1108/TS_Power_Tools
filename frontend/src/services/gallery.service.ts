import type {
  ApiResponse,
  GalleryCategory,
  GalleryItem,
  GalleryQueryParams,
  PaginationMeta,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export const galleryService = {
  async getGalleryItems(
    params: GalleryQueryParams = {}
  ): Promise<{ items: GalleryItem[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/gallery', { params });
    return normalizeListResponse<GalleryItem>(data, params.page || 1, params.limit || 24);
  },

  async getGalleryCategories(): Promise<GalleryCategory[]> {
    const { data } = await axiosInstance.get('/gallery/categories');
    return normalizeListResponse<GalleryCategory>(data, 1, 50).items;
  },

  async createGalleryCategory(payload: {
    name: string;
    slug?: string;
    description?: string;
  }): Promise<GalleryCategory> {
    const { data } = await axiosInstance.post<ApiResponse<GalleryCategory>>(
      '/admin/gallery/categories',
      payload
    );
    return data.data;
  },

  async deleteGalleryCategory(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/gallery/categories/${id}`);
  },

  async createGalleryItem(formData: FormData): Promise<GalleryItem> {
    const { data } = await axiosInstance.post<ApiResponse<GalleryItem>>(
      '/admin/gallery',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async updateGalleryItem(
    id: number | string,
    formData: FormData
  ): Promise<GalleryItem> {
    const { data } = await axiosInstance.put<ApiResponse<GalleryItem>>(
      `/admin/gallery/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async deleteGalleryItem(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/gallery/${id}`);
  },
};
