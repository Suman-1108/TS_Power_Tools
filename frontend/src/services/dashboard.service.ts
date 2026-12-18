import type { ApiResponse, DashboardOverview } from '@/interfaces';
import { axiosInstance } from './axiosInstance';

export const dashboardService = {
  async getOverview(): Promise<DashboardOverview> {
    const { data } = await axiosInstance.get<ApiResponse<DashboardOverview>>(
      '/admin/dashboard'
    );
    return data.data;
  },
};
