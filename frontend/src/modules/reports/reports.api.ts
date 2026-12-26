import { ACCESS_TOKEN_KEY, ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type { DashboardSummary } from '../../types/qlcv';

export const reportsApi = {
  async getDashboard(): Promise<DashboardSummary> {
    const res = await apiClient.get<ApiSuccessResponse<DashboardSummary>>('/reports/dashboard');
    return res.data.data;
  },

  async exportCsvBlob(): Promise<Blob> {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    const res = await fetch(`${baseURL}/reports/export-csv`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) throw new Error('Xuất báo cáo thất bại');
    return res.blob();
  }
};
