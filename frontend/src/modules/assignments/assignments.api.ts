import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type {
  AssignmentItem,
  ProjectItem,
  TaskItem,
  UserProfile,
  VaiTroTrongTask
} from '../../types/qlcv';

export interface AvailabilityInfo {
  totalAvailableHours: number;
  usedHours: number;
  projectedLoadPct: number;
  isOverloaded: boolean;
  hasLeaveConflict: boolean;
}

export const assignmentsApi = {
  async fetchAll(): Promise<{
    tasks: TaskItem[];
    projects: ProjectItem[];
    users: UserProfile[];
    assignments: AssignmentItem[];
  }> {
    const [taskRes, projRes, userRes, assignRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks'),
      apiClient.get<ApiSuccessResponse<ProjectItem[]>>('/planning/projects'),
      apiClient.get<ApiSuccessResponse<UserProfile[]>>('/catalog/users'),
      apiClient.get<ApiSuccessResponse<AssignmentItem[]>>('/assignments')
    ]);
    return {
      tasks: taskRes.data.data,
      projects: projRes.data.data,
      users: userRes.data.data.filter((u) => u.trang_thai === 'HOAT_DONG'),
      assignments: assignRes.data.data
    };
  },

  async checkAvailability(params: {
    ma_nguoi_dung: string;
    tu_ngay: string;
    den_ngay: string;
    gio: number;
  }): Promise<AvailabilityInfo> {
    const res = await apiClient.get<ApiSuccessResponse<AvailabilityInfo>>(
      '/assignments/availability',
      { params }
    );
    return res.data.data;
  },

  async assignTask(payload: {
    ma_cong_viec: string;
    hinh_thuc_giao: 'CA_NHAN';
    ma_nguoi_dung: string;
    vai_tro_trong_task: VaiTroTrongTask;
    trach_nhiem_cu_the: string;
    gio_phan_bo: number;
    tu_ngay: string;
    den_ngay: string;
    auto_transfer_if_exist: boolean;
    allow_overload_override: boolean;
  }): Promise<void> {
    await apiClient.post('/assignments', payload);
  },

  async transferAssignment(
    maPhanCong: string,
    payload: { ma_nguoi_nhan_moi: string; ly_do_chuyen_giao: string; allow_overload_override: boolean }
  ): Promise<void> {
    await apiClient.post(`/assignments/${maPhanCong}/transfer`, payload);
  },

  async revokeAssignment(maPhanCong: string): Promise<void> {
    await apiClient.patch(`/assignments/${maPhanCong}/revoke`);
  }
};
