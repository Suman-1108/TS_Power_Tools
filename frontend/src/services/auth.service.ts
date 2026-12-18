import type {
  AdminUser,
  ApiResponse,
  AuthResponse,
  ChangePasswordPayload,
  LoginCredentials,
  UpdateProfilePayload,
} from '@/interfaces';
import { axiosInstance } from './axiosInstance';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await axiosInstance.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      credentials
    );
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await axiosInstance.post('/auth/logout');
    } catch {
      // Clear local session regardless of server response
    }
  },

  async getProfile(): Promise<AdminUser> {
    const { data } = await axiosInstance.get<ApiResponse<AdminUser>>('/admin/profile');
    return data.data;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<AdminUser> {
    const { data } = await axiosInstance.put<ApiResponse<AdminUser>>(
      '/admin/profile',
      payload
    );
    return data.data;
  },

  async uploadAvatar(file: File): Promise<AdminUser> {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await axiosInstance.put<ApiResponse<AdminUser>>(
      '/admin/profile/avatar',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    const { data } = await axiosInstance.put<ApiResponse<{ message?: string }>>(
      '/admin/change-password',
      payload
    );
    return { message: data.message || data.data?.message || 'Password updated successfully.' };
  },
};
