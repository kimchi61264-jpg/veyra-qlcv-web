import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type { IssueItem, TaskItem } from '../../types/qlcv';

export const coordinationApi = {
  async fetchAll(): Promise<{ issues: IssueItem[]; tasks: TaskItem[] }> {
    const [issRes, taskRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<IssueItem[]>>('/coordination/issues'),
      apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks')
    ]);
    return { issues: issRes.data.data, tasks: taskRes.data.data };
  },

  async scanSla(): Promise<{ overdueFound: number; newAlertsCreated: number }> {
    const res = await apiClient.post<
      ApiSuccessResponse<{ overdueFound: number; newAlertsCreated: number }>
    >('/coordination/scan');
    return res.data.data;
  },

  async executeCoordination(payload: {
    ma_cong_viec: string;
    loai_van_de: 'CHAM_TIEN_DO';
    phuong_an_dieu_phoi: string;
    mo_ta_nguyen_nhan: string;
    new_deadline: string | null;
  }): Promise<void> {
    await apiClient.post('/coordination/execute', payload);
  },

  async closeIssue(maDieuPhoi: string, ketQuaKhacPhuc: string): Promise<void> {
    await apiClient.patch(`/coordination/${maDieuPhoi}/close`, {
      ket_qua_khac_phuc: ketQuaKhacPhuc
    });
  }
};
