import type { MucDoUuTien, TrangThaiCongViec, TrangThaiYeuCau } from '../types/qlcv';

const TASK_STATUS_MAP: Record<TrangThaiCongViec, { label: string; cls: string }> = {
  MOI_TAO: { label: 'Mới tạo', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  DA_GIAO: { label: 'Đã giao', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  DANG_THUC_HIEN: { label: 'Đang thực hiện', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
  CHO_KIEM_DUYET: { label: 'Chờ kiểm duyệt', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  YEU_CAU_LAM_LAI: { label: 'Làm lại', cls: 'bg-red-50 text-red-700 border-red-200' },
  TAM_DUNG: { label: 'Tạm dừng', cls: 'bg-slate-100 text-slate-600 border-slate-300' },
  HOAN_THANH: { label: 'Hoàn thành', cls: 'bg-green-50 text-green-700 border-green-200' },
  DA_HUY: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-500 border-slate-200' }
};

const PRIORITY_MAP: Record<MucDoUuTien, { label: string; cls: string }> = {
  THAP: { label: 'Thấp', cls: 'bg-slate-100 text-slate-700' },
  TRUNG_BINH: { label: 'Trung bình', cls: 'bg-blue-50 text-blue-700' },
  CAO: { label: 'Cao', cls: 'bg-amber-100 text-amber-800' },
  KHAN_CAP: { label: 'Khẩn cấp', cls: 'bg-red-100 text-red-700 font-semibold' }
};

const REQUEST_STATUS_MAP: Record<TrangThaiYeuCau, { label: string; cls: string }> = {
  CHO_TIEP_NHAN: { label: 'Chờ tiếp nhận', cls: 'bg-amber-50 text-amber-800' },
  CAN_BO_SUNG: { label: 'Cần bổ sung', cls: 'bg-red-50 text-red-700' },
  DA_TIEP_NHAN: { label: 'Đã tiếp nhận', cls: 'bg-blue-50 text-blue-700' },
  DANG_TRIEN_KHAI: { label: 'Đang triển khai', cls: 'bg-blue-100 text-blue-800' },
  HOAN_THANH: { label: 'Hoàn thành', cls: 'bg-green-50 text-green-700' },
  TU_CHOI: { label: 'Từ chối', cls: 'bg-red-100 text-red-700' }
};

export function TaskStatusBadge({ status }: { status: TrangThaiCongViec }) {
  const cfg = TASK_STATUS_MAP[status] ?? { label: status, cls: 'bg-slate-100 text-slate-700' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: MucDoUuTien }) {
  const cfg = PRIORITY_MAP[priority] ?? { label: priority, cls: 'bg-slate-100 text-slate-700' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function RequestStatusBadge({ status }: { status: TrangThaiYeuCau }) {
  const cfg = REQUEST_STATUS_MAP[status] ?? { label: status, cls: 'bg-slate-100 text-slate-700' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
