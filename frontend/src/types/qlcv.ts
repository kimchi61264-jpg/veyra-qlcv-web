export type VaiTroHeThong =
  | 'ADMIN'
  | 'GIAM_DOC'
  | 'TRUONG_PHONG'
  | 'NHAN_VIEN'
  | 'NGUOI_YEU_CAU';

export type TrangThaiCongViec =
  | 'MOI_TAO'
  | 'DA_GIAO'
  | 'DANG_THUC_HIEN'
  | 'CHO_KIEM_DUYET'
  | 'YEU_CAU_LAM_LAI'
  | 'TAM_DUNG'
  | 'HOAN_THANH'
  | 'DA_HUY';

export type MucDoUuTien = 'THAP' | 'TRUNG_BINH' | 'CAO' | 'KHAN_CAP';
export type VaiTroTrongTask =
  | 'NGUOI_GIAO'
  | 'PHU_TRACH_CHINH'
  | 'PHOI_HOP'
  | 'KIEM_DUYET'
  | 'PHE_DUYET';
export type CapDoCongViec = 'TASK' | 'SUBTASK' | 'MILESTONE';
export type PhanLoaiCongViec = 'THUONG_XUYEN' | 'DOT_XUAT' | 'DU_AN';
export type TrangThaiYeuCau =
  | 'CHO_TIEP_NHAN'
  | 'CAN_BO_SUNG'
  | 'DA_TIEP_NHAN'
  | 'DANG_TRIEN_KHAI'
  | 'HOAN_THANH'
  | 'TU_CHOI';
export type TrangThaiNhanViec =
  | 'CHO_XAC_NHAN'
  | 'DA_NHAN_VIEC'
  | 'XIN_DIEU_CHINH'
  | 'DA_CHUYEN_GIAO'
  | 'DA_THU_HOI';

export interface UserProfile {
  ma_nguoi_dung: string;
  ho_ten: string;
  email: string;
  so_dien_thoai?: string | null;
  ma_phong_ban: string | null;
  chuc_vu?: string | null;
  vai_tro_he_thong: VaiTroHeThong;
  gio_lam_chuan_ngay: number;
  trang_thai: string;
  phong_ban?: { ma_phong_ban: string; ten_phong_ban: string } | null;
}

export interface DepartmentItem {
  ma_phong_ban: string;
  ten_phong_ban: string;
  mo_ta?: string | null;
  trang_thai: string;
}

export interface WorkGroupItem {
  ma_nhom: string;
  ten_nhom: string;
  loai_cong_viecs: Array<{
    ma_loai: string;
    ten_loai: string;
    sla_gio_mac_dinh?: number;
  }>;
}

export interface SystemConfigItem {
  ma_cau_hinh: string;
  ten_tham_so: string;
  gia_tri: string;
  mo_ta?: string | null;
}

export interface RequestItem {
  ma_yeu_cau: string;
  nguon_yeu_cau: string;
  tieu_de: string;
  noi_dung: string;
  ma_nguoi_tao: string;
  ten_khach_hang?: string | null;
  ma_loai: string;
  phan_loai: PhanLoaiCongViec;
  muc_do_uu_tien: MucDoUuTien;
  trang_thai: TrangThaiYeuCau;
  tai_lieu_url?: string | null;
  phan_hoi_tham_dinh?: string | null;
  ngay_tao: string;
  nguoi_tao?: { ho_ten: string; email: string };
  loai_cong_viec?: { ten_loai: string };
}

export interface ProjectItem {
  ma_du_an: string;
  ten_du_an: string;
  mo_ta?: string | null;
  ngay_bat_dau: string;
  ngay_ket_thuc: string;
  trang_thai: string;
}

export interface AssignmentItem {
  ma_phan_cong: string;
  ma_cong_viec: string;
  ma_nguoi_dung: string;
  vai_tro_trong_task: VaiTroTrongTask;
  trach_nhiem_cu_the?: string | null;
  gio_phan_bo: number;
  trang_thai_nhan_viec: TrangThaiNhanViec;
  ghi_chu?: string | null;
  ngay_phan_cong: string;
  nguoi_dung?: { ma_nguoi_dung: string; ho_ten: string; email: string };
  cong_viec?: {
    ma_cong_viec: string;
    ten_cong_viec: string;
    deadline: string;
    trang_thai: TrangThaiCongViec;
    phan_tram_hoan_thanh: number;
    muc_do_uu_tien: MucDoUuTien;
  };
}

export interface TaskItem {
  ma_cong_viec: string;
  ma_du_an: string | null;
  ma_cong_viec_cha?: string | null;
  cap_do: CapDoCongViec;
  ten_cong_viec: string;
  mo_ta?: string | null;
  ma_loai: string;
  trang_thai: TrangThaiCongViec;
  muc_do_uu_tien: MucDoUuTien;
  ngay_bat_dau_kh: string;
  duration_ngay: number;
  deadline: string;
  gio_du_kien_kh: number;
  tong_gio_thuc_te: number;
  phan_tram_hoan_thanh: number;
  ket_qua_tom_tat?: string | null;
  du_an?: { ten_du_an: string } | null;
  phan_congs?: AssignmentItem[];
  phu_thuoc_sau?: Array<{ ma_cong_viec_truoc: string; loai_quan_he: string }>;
}

export interface IssueItem {
  ma_dieu_phoi: string;
  ma_cong_viec: string;
  loai_van_de: string;
  mo_ta_nguyen_nhan: string;
  trang_thai: 'MOI_GHI_NHAN' | 'DANG_KHAC_PHUC' | 'DA_XU_LY_XONG';
  nguon_phat_hien: string;
  phuong_an_dieu_phoi?: string | null;
  ket_qua_khac_phuc?: string | null;
  ngay_ghi_nhan: string;
  cong_viec?: {
    ma_cong_viec: string;
    ten_cong_viec: string;
    deadline: string;
    trang_thai: TrangThaiCongViec;
  };
}

export interface NotificationItem {
  ma_thong_bao: string;
  loai_thong_bao: string;
  tieu_de: string;
  noi_dung: string;
  duong_dan_dich?: string | null;
  da_doc: boolean;
  ngay_gui: string;
}

export interface AuditLogItem {
  ma_log: string;
  ma_nguoi_dung?: string | null;
  vai_tro?: string | null;
  hanh_dong: string;
  bang_tac_dong: string;
  ma_ban_ghi: string;
  thoi_gian: string;
}

export interface CommentItem {
  ma_binh_luan: string;
  ma_cong_viec: string;
  ma_nguoi_dung: string;
  noi_dung: string;
  ngay_tao: string;
  nguoi_dung: {
    ma_nguoi_dung: string;
    ho_ten: string;
    vai_tro_he_thong: VaiTroHeThong;
  };
}

export interface ScheduleItem {
  ma_lich: string;
  pham_vi: 'TOAN_CONG_TY' | 'CA_NHAN';
  ma_nguoi_dung?: string | null;
  loai_ngay: 'NGHI_LE' | 'NGHI_PHEP' | 'CONG_TAC' | 'TANG_CA';
  tu_ngay: string;
  den_ngay: string;
  gio_dieu_chinh_ngay: number;
  ghi_chu?: string | null;
  nguoi_dung?: { ma_nguoi_dung: string; ho_ten: string; email: string } | null;
}

export interface DashboardSummary {
  kpi: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    otherTasks?: number;
    avgProgress: number;
    totalPlannedHours: number;
    totalActualHours: number;
    pendingRequests: number;
    openIssues: number;
  };
  projectProgress: Array<{
    ma_du_an: string;
    ten_du_an: string;
    totalTasks: number;
    completedTasks: number;
    overdueTasks?: number;
    avgProgress: number;
  }>;
  staffPerformance: Array<{
    ma_nguoi_dung: string;
    ho_ten: string;
    vai_tro_he_thong: VaiTroHeThong;
    so_viec_phu_trach: number;
    hoan_thanh_dung_han: number;
    dang_qua_han: number;
    gio_phan_bo: number;
    diem_hieu_suat: number;
  }>;
  recentActivities?: Array<{
    ma_log: string;
    nguoi_thuc_hien: string;
    hanh_dong: string;
    bang_tac_dong: string;
    ma_ban_ghi: string;
    thoi_gian: string;
  }>;
}
