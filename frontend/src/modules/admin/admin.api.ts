import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type {
  AuditLogItem,
  DepartmentItem,
  ScheduleItem,
  SystemConfigItem,
  UserProfile,
  VaiTroHeThong
} from '../../types/qlcv';

export const adminApi = {
  async fetchAll(): Promise<{
    users: UserProfile[];
    departments: DepartmentItem[];
    configs: SystemConfigItem[];
    schedules: ScheduleItem[];
    logs: AuditLogItem[];
  }> {
    const [uRes, mRes, sRes, lRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<UserProfile[]>>('/catalog/users'),
      apiClient.get<
        ApiSuccessResponse<{
          phongBans?: DepartmentItem[];
          cauHinhs?: SystemConfigItem[];
          departments?: DepartmentItem[];
          configs?: SystemConfigItem[];
        }>
      >('/catalog/metadata'),
      apiClient.get<ApiSuccessResponse<ScheduleItem[]>>('/catalog/schedules'),
      apiClient.get<ApiSuccessResponse<AuditLogItem[]>>('/reports/audit-logs')
    ]);
    return {
      users: uRes.data.data,
      departments: mRes.data.data.phongBans ?? mRes.data.data.departments ?? [],
      configs: mRes.data.data.cauHinhs ?? mRes.data.data.configs ?? [],
      schedules: sRes.data.data,
      logs: lRes.data.data
    };
  },

  async updateUser(
    maNguoiDung: string,
    payload: { vai_tro_he_thong?: VaiTroHeThong; ma_phong_ban?: string | null; trang_thai?: string }
  ): Promise<void> {
    await apiClient.patch(`/catalog/users/${maNguoiDung}`, payload);
  },

  async createUser(payload: {
    ho_ten: string;
    email: string;
    mat_khau: string;
    vai_tro_he_thong: VaiTroHeThong;
    ma_phong_ban?: string;
    gio_lam_chuan_ngay: number;
  }): Promise<void> {
    await apiClient.post('/catalog/users', payload);
  },

  async createSchedule(payload: {
    pham_vi: 'TOAN_CONG_TY' | 'CA_NHAN';
    ma_nguoi_dung: string | null;
    loai_ngay: 'NGHI_LE' | 'NGHI_PHEP' | 'CONG_TAC' | 'TANG_CA';
    tu_ngay: string;
    den_ngay: string;
    gio_dieu_chinh_ngay: number;
    ghi_chu: string | null;
  }): Promise<void> {
    await apiClient.post('/catalog/schedules', payload);
  },

  async deleteSchedule(maLich: string): Promise<void> {
    await apiClient.delete(`/catalog/schedules/${maLich}`);
  }
};
