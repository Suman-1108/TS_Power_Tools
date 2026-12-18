import type {
  ApiResponse,
  Brand,
  BrandQueryParams,
  PaginationMeta,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export const brandService = {
  async getBrands(
    params: BrandQueryParams = {}
  ): Promise<{ items: Brand[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/brands', { params });
    return normalizeListResponse<Brand>(data, params.page || 1, params.limit || 50);
  },

  async getAdminBrands(
    params: BrandQueryParams = {}
  ): Promise<{ items: Brand[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/admin/brands', { params });
    return normalizeListResponse<Brand>(data, params.page || 1, params.limit || 50);
  },

  async createBrand(formData: FormData): Promise<Brand> {
    const { data } = await axiosInstance.post<ApiResponse<Brand>>(
      '/admin/brands',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async updateBrand(id: number | string, formData: FormData): Promise<Brand> {
    const { data } = await axiosInstance.put<ApiResponse<Brand>>(
      `/admin/brands/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async toggleBrandStatus(id: number | string, isActive: boolean): Promise<Brand> {
    const { data } = await axiosInstance.patch<ApiResponse<Brand>>(
      `/admin/brands/${id}/status`,
      { isActive }
    );
    return data.data;
  },

  async deleteBrand(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/brands/${id}`);
  },
};
