import type {
  ApiResponse,
  Category,
  CategoryQueryParams,
  PaginationMeta,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export const categoryService = {
  async getCategories(
    params: CategoryQueryParams = {}
  ): Promise<{ items: Category[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/categories', { params });
    return normalizeListResponse<Category>(data, params.page || 1, params.limit || 50);
  },

  async getAdminCategories(
    params: CategoryQueryParams = {}
  ): Promise<{ items: Category[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/admin/categories', { params });
    return normalizeListResponse<Category>(data, params.page || 1, params.limit || 50);
  },

  async createCategory(formData: FormData): Promise<Category> {
    const { data } = await axiosInstance.post<ApiResponse<Category>>(
      '/admin/categories',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async updateCategory(id: number | string, formData: FormData): Promise<Category> {
    const { data } = await axiosInstance.put<ApiResponse<Category>>(
      `/admin/categories/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async toggleCategoryStatus(
    id: number | string,
    isActive: boolean
  ): Promise<Category> {
    const { data } = await axiosInstance.patch<ApiResponse<Category>>(
      `/admin/categories/${id}/status`,
      { isActive }
    );
    return data.data;
  },

  async deleteCategory(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/categories/${id}`);
  },
};
