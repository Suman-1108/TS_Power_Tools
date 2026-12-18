import type { ApiResponse, ContactInfo, WebsiteSettings } from '@/interfaces';
import { axiosInstance } from './axiosInstance';

export const settingsService = {
  async getContactInfo(): Promise<ContactInfo> {
    const { data } = await axiosInstance.get<ApiResponse<ContactInfo>>('/contact-info');
    return data.data;
  },

  async updateContactInfo(payload: ContactInfo): Promise<ContactInfo> {
    const { data } = await axiosInstance.put<ApiResponse<ContactInfo>>(
      '/admin/contact-info',
      payload
    );
    return data.data;
  },

  async getWebsiteSettings(): Promise<WebsiteSettings> {
    const { data } = await axiosInstance.get<ApiResponse<WebsiteSettings>>('/settings');
    return data.data;
  },

  async updateWebsiteSettings(formData: FormData): Promise<WebsiteSettings> {
    const { data } = await axiosInstance.put<ApiResponse<WebsiteSettings>>(
      '/admin/settings',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },
};
