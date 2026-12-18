import type {
  ApiResponse,
  CreateEnquiryPayload,
  Enquiry,
  EnquiryQueryParams,
  PaginationMeta,
  UpdateEnquiryPayload,
} from '@/interfaces';
import { axiosInstance, normalizeListResponse } from './axiosInstance';

export const enquiryService = {
  async submitEnquiry(payload: CreateEnquiryPayload): Promise<Enquiry> {
    const { data } = await axiosInstance.post<ApiResponse<Enquiry>>(
      '/enquiries',
      payload
    );
    return data.data;
  },

  async getEnquiries(
    params: EnquiryQueryParams = {}
  ): Promise<{ items: Enquiry[]; pagination: PaginationMeta }> {
    const { data } = await axiosInstance.get('/admin/enquiries', { params });
    return normalizeListResponse<Enquiry>(data, params.page || 1, params.limit || 15);
  },

  async updateEnquiry(
    id: number | string,
    payload: UpdateEnquiryPayload
  ): Promise<Enquiry> {
    const { data } = await axiosInstance.put<ApiResponse<Enquiry>>(
      `/admin/enquiries/${id}`,
      payload
    );
    return data.data;
  },

  async deleteEnquiry(id: number | string): Promise<void> {
    await axiosInstance.delete(`/admin/enquiries/${id}`);
  },
};
