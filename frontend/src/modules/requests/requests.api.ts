import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type {
  MucDoUuTien,
  PhanLoaiCongViec,
  ProjectItem,
  RequestItem,
  WorkGroupItem
} from '../../types/qlcv';

export const requestsApi = {
  async fetchAll(): Promise<{
    requests: RequestItem[];
    workGroups: WorkGroupItem[];
    projects: ProjectItem[];
  }> {
    const [reqRes, metaRes, projRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<RequestItem[]>>('/requests'),
      apiClient.get<ApiSuccessResponse<{ workGroups: WorkGroupItem[] }>>('/catalog/metadata'),
      apiClient.get<ApiSuccessResponse<ProjectItem[]>>('/planning/projects')
    ]);
    return {
      requests: reqRes.data.data,
      workGroups: metaRes.data.data.workGroups ?? [],
      projects: projRes.data.data
    };
  },

  async uploadFile(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<ApiSuccessResponse<{ url: string }>>('/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data.url;
  },

  async createRequest(payload: {
    nguon_yeu_cau: string;
    tieu_de: string;
    noi_dung: string;
    ma_loai: string;
    phan_loai: PhanLoaiCongViec;
    muc_do_uu_tien: MucDoUuTien;
    tai_lieu_url: string | null;
  }): Promise<void> {
    await apiClient.post('/requests', payload);
  },

  async intakeRequest(
    maYeuCau: string,
    payload: {
      trang_thai: 'DA_TIEP_NHAN' | 'TU_CHOI';
      phan_hoi_tham_dinh: string;
      create_task_now: boolean;
      ma_du_an: string | null;
      duration_ngay: number;
      gio_du_kien_kh: number;
    }
  ): Promise<void> {
    await apiClient.post(`/requests/${maYeuCau}/intake`, payload);
  }
};
