import type {
  ApiResponse,
  PaginationMeta,
  ServiceItem,
  ServiceQueryParams,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export const serviceItemService = {
  async getServices(
    params: ServiceQueryParams = {}
  ): Promise<{ items: ServiceItem[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/services', { params });
    return normalizeListResponse<ServiceItem>(data, params.page || 1, params.limit || 50);
  },

  async getAdminServices(
    params: ServiceQueryParams = {}
  ): Promise<{ items: ServiceItem[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/admin/services', { params });
    return normalizeListResponse<ServiceItem>(data, params.page || 1, params.limit || 50);
  },

  async createService(formData: FormData): Promise<ServiceItem> {
    const { data } = await axiosInstance.post<ApiResponse<ServiceItem>>(
      '/admin/services',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async updateService(id: number | string, formData: FormData): Promise<ServiceItem> {
    const { data } = await axiosInstance.put<ApiResponse<ServiceItem>>(
      `/admin/services/${id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async toggleServiceStatus(
    id: number | string,
    isActive: boolean
  ): Promise<ServiceItem> {
    const { data } = await axiosInstance.patch<ApiResponse<ServiceItem>>(
      `/admin/services/${id}/status`,
      { isActive }
    );
    return data.data;
  },

  async deleteService(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/services/${id}`);
  },
};
