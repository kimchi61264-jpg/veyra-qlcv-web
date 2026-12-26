import { ApiSuccessResponse, apiClient } from '../../lib/apiClient';
import type {
  CapDoCongViec,
  MucDoUuTien,
  ProjectItem,
  TaskItem,
  WorkGroupItem
} from '../../types/qlcv';

export const planningApi = {
  async fetchAll(): Promise<{
    projects: ProjectItem[];
    tasks: TaskItem[];
    workGroups: WorkGroupItem[];
  }> {
    const [projRes, taskRes, metaRes] = await Promise.all([
      apiClient.get<ApiSuccessResponse<ProjectItem[]>>('/planning/projects'),
      apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks'),
      apiClient.get<ApiSuccessResponse<{ workGroups: WorkGroupItem[] }>>('/catalog/metadata')
    ]);
    return {
      projects: projRes.data.data,
      tasks: taskRes.data.data,
      workGroups: metaRes.data.data.workGroups ?? []
    };
  },

  async createProject(payload: {
    ten_du_an: string;
    mo_ta: string | null;
    ngay_bat_dau: string;
    ngay_ket_thuc: string;
  }): Promise<void> {
    await apiClient.post('/planning/projects', payload);
  },

  async createTask(payload: {
    ma_du_an: string | null;
    ma_cong_viec_cha: string | null;
    cap_do: CapDoCongViec;
    ten_cong_viec: string;
    mo_ta: string | null;
    ma_loai: string;
    muc_do_uu_tien: MucDoUuTien;
    ngay_bat_dau_kh: string;
    duration_ngay: number;
    deadline: string;
    gio_du_kien_kh: number;
  }): Promise<void> {
    await apiClient.post('/planning/tasks', payload);
  },

  async createDependency(payload: {
    ma_cong_viec_truoc: string;
    ma_cong_viec_sau: string;
    loai_quan_he: 'FS' | 'SS' | 'FF';
  }): Promise<void> {
    await apiClient.post('/planning/dependencies', payload);
  }
};
