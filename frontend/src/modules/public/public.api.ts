import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type { MucDoUuTien, TrangThaiCongViec, TrangThaiYeuCau, WorkGroupItem } from '../../types/qlcv';

export interface PublicTrackingResult {
  ma_yeu_cau: string;
  tieu_de: string;
  noi_dung: string;
  muc_do_uu_tien: MucDoUuTien;
  trang_thai: TrangThaiYeuCau;
  phan_hoi_tham_dinh?: string | null;
  ten_khach_hang?: string | null;
  ngay_tao: string;
  loai_cong_viec?: { ten_loai: string };
  cong_viecs: Array<{
    ma_cong_viec: string;
    ten_cong_viec: string;
    trang_thai: TrangThaiCongViec;
    phan_tram_hoan_thanh: number;
    deadline: string;
  }>;
}

export const publicApi = {
  async getMetadata(): Promise<WorkGroupItem[]> {
    const res = await apiClient.get<ApiSuccessResponse<{ workGroups: WorkGroupItem[] }>>(
      '/public/metadata'
    );
    return res.data.data.workGroups ?? [];
  },

  async uploadFile(file: File): Promise<string> {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<ApiSuccessResponse<{ url: string }>>('/public/uploads', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.data.url;
  },

  async submitRequest(payload: {
    ten_khach_hang: string;
    email_khach_hang: string;
    sdt_khach_hang: string | null;
    tieu_de: string;
    noi_dung: string;
    ma_loai: string;
    muc_do_uu_tien: MucDoUuTien;
    deadline_mong_muon: string | null;
    tai_lieu_url: string | null;
  }): Promise<string> {
    const res = await apiClient.post<ApiSuccessResponse<{ ma_yeu_cau: string }>>(
      '/public/requests',
      payload
    );
    return res.data.data.ma_yeu_cau;
  },

  async trackRequest(maYeuCau: string): Promise<PublicTrackingResult> {
    const res = await apiClient.get<ApiSuccessResponse<PublicTrackingResult>>(
      `/public/requests/${encodeURIComponent(maYeuCau)}`
    );
    return res.data.data;
  }
};
