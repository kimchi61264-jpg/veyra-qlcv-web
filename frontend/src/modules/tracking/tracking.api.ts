import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type { AssignmentItem, TaskItem } from '../../types/qlcv';

export const trackingApi = {
  async fetchWorkspaceData(maNguoiDung?: string): Promise<{
    tasks: TaskItem[];
    myAssignments: AssignmentItem[];
  }> {
    const [taskRes, assignRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks'),
      apiClient.get<ApiSuccessResponse<AssignmentItem[]>>('/assignments')
    ]);
    const myAssignments = assignRes.data.data.filter(
      (a) =>
        a.ma_nguoi_dung === maNguoiDung &&
        a.trang_thai_nhan_viec !== 'DA_CHUYEN_GIAO' &&
        a.trang_thai_nhan_viec !== 'DA_THU_HOI'
    );
    return { tasks: taskRes.data.data, myAssignments };
  },

  async confirmAssignment(maPhanCong: string): Promise<void> {
    await apiClient.patch(`/assignments/${maPhanCong}/respond`, {
      trang_thai_nhan_viec: 'DA_NHAN_VIEC'
    });
  },

  async uploadProof(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<ApiSuccessResponse<{ url: string }>>('/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data.url;
  },

  async updateProgress(payload: {
    ma_cong_viec: string;
    phan_tram_moi: number;
    so_gio_thuc_te: number;
    noi_dung_ket_qua: string;
    link_minh_chung: string | null;
    de_nghi_nghiem_thu: boolean;
  }): Promise<void> {
    await apiClient.post('/tracking/progress', payload);
  },

  async reviewTask(
    maCongViec: string,
    payload: { ket_qua_duyet: 'DAT' | 'CHUA_DAT'; nhan_xet_duyet: string; phan_tram_dieu_chinh?: number }
  ): Promise<void> {
    await apiClient.post(`/tracking/review/${maCongViec}`, payload);
  },

  async reportIssue(payload: {
    ma_cong_viec: string;
    loai_van_de: 'CHAM_TIEN_DO';
    muc_do_anh_huong: 'CAO';
    mo_ta_nguyen_nhan: string;
  }): Promise<void> {
    await apiClient.post('/tracking/issues', payload);
  }
};
