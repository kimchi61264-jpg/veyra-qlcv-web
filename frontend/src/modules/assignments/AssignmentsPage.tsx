import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRightLeft,
  Ban,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { PriorityBadge } from '../../components/StatusBadge';
import { ApiSuccessResponse, apiClient, extractApiErrorMessage } from '../../lib/apiClient';
import type {
  AssignmentItem,
  ProjectItem,
  TaskItem,
  UserProfile,
  VaiTroTrongTask
} from '../../types/qlcv';

interface AvailabilityInfo {
  totalAvailableHours: number;
  usedHours: number;
  projectedLoadPct: number;
  isOverloaded: boolean;
  hasLeaveConflict: boolean;
}

const RACI_BADGE: Record<VaiTroTrongTask, { label: string; cls: string }> = {
  PHU_TRACH_CHINH: { label: 'Phụ trách chính', cls: 'bg-[#FEF3C7] text-[#B45309]' },
  PHOI_HOP: { label: 'Phối hợp', cls: 'bg-[#E0ECFF] text-[#1D4ED8]' },
  KIEM_DUYET: { label: 'Kiểm duyệt', cls: 'bg-[#DCFCE7] text-[#15803D]' },
  PHE_DUYET: { label: 'Phê duyệt', cls: 'bg-[#F3E8FF] text-[#7E22CE]' },
  NGUOI_GIAO: { label: 'Người giao', cls: 'bg-slate-100 text-slate-700' }
};

function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AssignmentsPage() {
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);

  const [maCongViec, setMaCongViec] = useState('');
  const [maNguoiDung, setMaNguoiDung] = useState('');
  const [vaiTro, setVaiTro] = useState<VaiTroTrongTask>('PHU_TRACH_CHINH');
  const [gioPhanBo, setGioPhanBo] = useState(16);
  const [trachNhiem, setTrachNhiem] = useState(
    'Phụ trách phát triển và hoàn thiện công việc theo đúng yêu cầu.'
  );
  const [tuNgay, setTuNgay] = useState(() => new Date().toISOString().slice(0, 10));
  const [denNgay, setDenNgay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [allowOverride, setAllowOverride] = useState(false);
  const [avail, setAvail] = useState<AvailabilityInfo | null>(null);

  const [filterProj, setFilterProj] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [transferTarget, setTransferTarget] = useState<AssignmentItem | null>(null);
  const [newUserId, setNewUserId] = useState('');
  const [transferReason, setTransferReason] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [taskRes, projRes, userRes, assignRes] = await Promise.all([
        apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks'),
        apiClient.get<ApiSuccessResponse<ProjectItem[]>>('/planning/projects'),
        apiClient.get<ApiSuccessResponse<UserProfile[]>>('/catalog/users'),
        apiClient.get<ApiSuccessResponse<AssignmentItem[]>>('/assignments')
      ]);
      setTasks(taskRes.data.data);
      setProjects(projRes.data.data);
      const staff = userRes.data.data.filter((u) => u.trang_thai === 'HOAT_DONG');
      setUsers(staff);
      setAssignments(assignRes.data.data);
      if (taskRes.data.data[0]) setMaCongViec((p) => p || taskRes.data.data[0].ma_cong_viec);
      if (staff[0]) {
        setMaNguoiDung((p) => p || staff[0].ma_nguoi_dung);
        setNewUserId((p) => p || staff[0].ma_nguoi_dung);
      }
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, lastEventTick]);

  useEffect(() => {
    if (!maNguoiDung || !tuNgay || !denNgay) return;
    const timer = setTimeout(() => {
      void apiClient
        .get<ApiSuccessResponse<AvailabilityInfo>>('/assignments/availability', {
          params: { ma_nguoi_dung: maNguoiDung, tu_ngay: tuNgay, den_ngay: denNgay, gio: gioPhanBo }
        })
        .then((res) => setAvail(res.data.data))
        .catch(() => setAvail(null));
    }, 200);
    return () => clearTimeout(timer);
  }, [maNguoiDung, tuNgay, denNgay, gioPhanBo]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/assignments', {
        ma_cong_viec: maCongViec,
        hinh_thuc_giao: 'CA_NHAN',
        ma_nguoi_dung: maNguoiDung,
        vai_tro_trong_task: vaiTro,
        trach_nhiem_cu_the: trachNhiem,
        gio_phan_bo: gioPhanBo,
        tu_ngay: tuNgay,
        den_ngay: denNgay,
        auto_transfer_if_exist: true,
        allow_overload_override: allowOverride
      });
      pushToast('Đã giao việc RACI & gửi thông báo Realtime + Email thành công', 'success');
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleTransfer = async () => {
    if (!transferTarget) return;
    if (!transferReason.trim()) {
      pushToast('Vui lòng nhập lý do chuyển giao công việc', 'error');
      return;
    }
    try {
      await apiClient.post(`/assignments/${transferTarget.ma_phan_cong}/transfer`, {
        ma_nguoi_nhan_moi: newUserId,
        ly_do_chuyen_giao: transferReason,
        allow_overload_override: true
      });
      pushToast('Đã chuyển giao công việc thành công', 'success');
      setTransferTarget(null);
      setTransferReason('');
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await apiClient.patch(`/assignments/${id}/revoke`);
      pushToast('Đã thu hồi phân công', 'info');
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const selectedStaff = users.find((u) => u.ma_nguoi_dung === maNguoiDung);
  const availTotal = avail?.totalAvailableHours ?? 160;
  const usedHours = avail?.usedHours ?? 0;
  const remainingHours = Math.max(0, availTotal - usedHours);
  const currentLoadPct = availTotal > 0 ? Math.min(100, Math.round((usedHours / availTotal) * 100)) : 0;
  const alertCount = (avail?.isOverloaded ? 1 : 0) + (avail?.hasLeaveConflict ? 1 : 0);

  const filteredAssignments = assignments.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    const taskTitle = (a.cong_viec?.ten_cong_viec ?? a.ma_cong_viec).toLowerCase();
    const staffName = (a.nguoi_dung?.ho_ten ?? a.ma_nguoi_dung).toLowerCase();
    const matchQ = !q || taskTitle.includes(q) || staffName.includes(q);
    const matchStatus = filterStatus === 'ALL' || a.trang_thai_nhan_viec === filterStatus;
    const taskObj = tasks.find((t) => t.ma_cong_viec === a.ma_cong_viec);
    const matchProj = filterProj === 'ALL' || taskObj?.ma_du_an === filterProj;
    return matchQ && matchStatus && matchProj;
  });

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">
              Giao việc RACI & Kiểm tra Tải
            </h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">
              Phân công công việc theo vai trò RACI và kiểm tra tải nhân sự theo thời gian thực
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0C2B64] shadow-sm hover:bg-blue-50"
          >
            <Calendar className="w-4 h-4 text-[#0B3B8C]" />
            <span>Lịch phân công</span>
          </Link>
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Giao việc mới</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Form Giao việc RACI */}
        <form
          ref={formRef}
          onSubmit={(e) => void handleAssign(e)}
          className="lg:col-span-7 bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pr-5">
            <div className="bg-gradient-to-r from-[#0C2B64] to-[#0B3B8C] text-white px-5 py-2.5 rounded-br-2xl inline-flex items-center gap-2 text-xs font-extrabold shadow-sm">
              <UserCheck className="w-4 h-4" />
              <span>Form Giao việc RACI</span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              Tự động kiểm tra tải & gửi thông báo
            </span>
          </div>

          <div className="p-5 space-y-4 flex-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Công việc <span className="text-red-500">*</span>
              </label>
              <select
                value={maCongViec}
                onChange={(e) => setMaCongViec(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
              >
                {tasks.map((t) => (
                  <option key={t.ma_cong_viec} value={t.ma_cong_viec}>
                    {t.ma_cong_viec} — {t.ten_cong_viec}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nhân sự <span className="text-red-500">*</span>
                </label>
                <select
                  value={maNguoiDung}
                  onChange={(e) => setMaNguoiDung(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  {users.map((u) => (
                    <option key={u.ma_nguoi_dung} value={u.ma_nguoi_dung}>
                      {u.ho_ten} ({u.vai_tro_he_thong})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Vai trò RACI <span className="text-red-500">*</span>
                </label>
                <select
                  value={vaiTro}
                  onChange={(e) => setVaiTro(e.target.value as VaiTroTrongTask)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="PHU_TRACH_CHINH">Phụ trách chính (R)</option>
                  <option value="PHOI_HOP">Phối hợp (C)</option>
                  <option value="KIEM_DUYET">Kiểm duyệt (A)</option>
                  <option value="PHE_DUYET">Phê duyệt (A)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-8">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Thời gian giao <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={tuNgay}
                    onChange={(e) => setTuNgay(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                  />
                  <span className="text-slate-400 shrink-0">→</span>
                  <input
                    type="date"
                    value={denNgay}
                    onChange={(e) => setDenNgay(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Số giờ phân bổ <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={gioPhanBo}
                    onChange={(e) => setGioPhanBo(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 pl-8 pr-10 py-2 text-xs font-semibold"
                  />
                  <span className="absolute right-3 top-2 text-xs text-slate-400">giờ</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Mô tả trách nhiệm <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400">{trachNhiem.length}/500</span>
              </div>
              <textarea
                required
                minLength={3}
                maxLength={500}
                rows={2}
                value={trachNhiem}
                onChange={(e) => setTrachNhiem(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            {/* Live Capacity Check Box */}
            <div className="rounded-2xl border border-blue-100 bg-[#F4F8FF] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#1D7AFC]" />
                <span>Kiểm tra Tải Nhân sự (Live Capacity Check)</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-12 items-center gap-3">
                <div className="col-span-2 sm:col-span-4 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(selectedStaff?.ho_ten)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F172A] truncate">
                      {selectedStaff?.ho_ten ?? 'Chưa chọn'}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {selectedStaff?.vai_tro_he_thong ?? ''}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 text-center">
                  <div className="text-[10px] text-slate-500">Quỹ giờ khả dụng</div>
                  <div className="text-xs font-extrabold text-[#1D7AFC]">{availTotal} giờ</div>
                </div>

                <div className="sm:col-span-2 text-center">
                  <div className="text-[10px] text-slate-500">Giờ đang gánh</div>
                  <div className="text-xs font-extrabold text-[#D97706]">{usedHours} giờ</div>
                </div>

                <div className="col-span-2 sm:col-span-4">
                  {avail && (avail.isOverloaded || avail.hasLeaveConflict) ? (
                    <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-2.5 text-[11px]">
                      <div className="flex items-center gap-1.5 font-bold text-[#DC2626]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {avail.isOverloaded
                            ? `Quá tải ${avail.projectedLoadPct}%!`
                            : 'Trùng lịch nghỉ phép!'}
                        </span>
                      </div>
                      <label className="mt-1.5 flex items-center gap-1.5 text-slate-700 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allowOverride}
                          onChange={(e) => setAllowOverride(e.target.checked)}
                          className="accent-red-600"
                        />
                        <span>Tôi đồng ý ghi đè cảnh báo</span>
                      </label>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#EEFCF4] border border-[#BCEFD2] p-2.5 text-[11px] text-center">
                      <div className="text-slate-500">Tải dự kiến</div>
                      <div className="text-sm font-extrabold text-[#15803D]">
                        {avail?.projectedLoadPct ?? 0}% (An toàn)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-500">
                <Paperclip className="w-3.5 h-3.5" />
                Thông báo tự động Realtime + Email
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] hover:from-[#1668DB] hover:to-[#0A4DC4] text-white text-xs font-bold shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Giao việc ngay</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right: 2 Stacked Cards */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Card 1: Tổng quan tải nhân sự */}
          <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#E0ECFF] text-[#1D7AFC] flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-[#0F172A]">Tổng quan tải nhân sự</h2>
              </div>
              <Link to="/" className="text-xs font-semibold text-[#1D7AFC] hover:underline">
                Xem chi tiết →
              </Link>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14.2" fill="none" stroke="#E2E8F0" strokeWidth="4.2" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14.2"
                    fill="none"
                    stroke={avail?.isOverloaded ? '#EF4444' : '#16A34A'}
                    strokeWidth="4.2"
                    strokeDasharray={`${currentLoadPct} ${100 - currentLoadPct}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold text-[#0F172A]">{currentLoadPct}%</span>
                  <span className="text-[10px] text-slate-500 font-medium">Tải hiện tại</span>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-50 text-[#1D7AFC] flex items-center justify-center">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Quỹ giờ trong khoảng</div>
                    <div className="font-bold text-[#0F172A]">{availTotal} giờ</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Giờ đã phân bổ</div>
                    <div className="font-bold text-[#0F172A]">{usedHours} giờ</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Còn trống</div>
                    <div className="font-bold text-[#15803D]">{remainingHours} giờ</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  avail?.isOverloaded ? 'bg-[#EF4444]' : 'bg-[#16A34A]'
                }`}
                style={{ width: `${currentLoadPct}%` }}
              />
            </div>
          </div>

          {/* Card 2: Lịch trùng & Cảnh báo */}
          <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] flex-1 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-[#0F172A]">Lịch trùng & Cảnh báo</h2>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  alertCount > 0 ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#DCFCE7] text-[#15803D]'
                }`}
              >
                {alertCount > 0 ? `${alertCount} cảnh báo` : 'Không có xung đột'}
              </span>
            </div>

            {alertCount > 0 ? (
              <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs">
                  <Calendar className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#991B1B]">
                      {avail?.hasLeaveConflict
                        ? `Trùng lịch nghỉ phép: ${selectedStaff?.ho_ten}`
                        : `Cảnh báo quá tải (${avail?.projectedLoadPct}%): ${selectedStaff?.ho_ten}`}
                    </div>
                    <div className="text-[11px] text-rose-700 mt-0.5">
                      Khoảng {tuNgay} → {denNgay}
                    </div>
                  </div>
                </div>
                <Link
                  to="/admin"
                  className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-slate-700 hover:bg-rose-50 shrink-0"
                >
                  Xem lịch
                </Link>
              </div>
            ) : (
              <div className="rounded-xl bg-[#EEFCF4] border border-[#BCEFD2] p-3.5 flex items-center justify-between gap-3 text-xs text-[#15803D]">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Nhân sự {selectedStaff?.ho_ten ?? ''} sẵn sàng nhận việc trong khoảng ngày này.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Table: Danh sách Phân công hiện tại */}
      <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#E0ECFF] text-[#1D7AFC] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-[#0F172A]">Danh sách Phân công hiện tại</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterProj}
              onChange={(e) => setFilterProj(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="ALL">Tất cả dự án</option>
              {projects.map((p) => (
                <option key={p.ma_du_an} value={p.ma_du_an}>
                  {p.ten_du_an}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="CHO_XAC_NHAN">Chờ xác nhận</option>
              <option value="DA_NHAN_VIEC">Đã nhận việc</option>
              <option value="XIN_DIEU_CHINH">Xin điều chỉnh</option>
              <option value="DA_CHUYEN_GIAO">Đã chuyển giao</option>
              <option value="DA_THU_HOI">Đã thu hồi</option>
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm..."
                className="rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-1.5 text-xs focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 w-10">#</th>
                <th className="px-4 py-3">Công việc</th>
                <th className="px-4 py-3">Nhân sự</th>
                <th className="px-4 py-3">Vai trò RACI</th>
                <th className="px-4 py-3">Số giờ</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssignments.map((a, idx) => {
                const raci = RACI_BADGE[a.vai_tro_trong_task] ?? {
                  label: a.vai_tro_trong_task,
                  cls: 'bg-slate-100 text-slate-700'
                };
                const canModify =
                  a.trang_thai_nhan_viec !== 'DA_CHUYEN_GIAO' &&
                  a.trang_thai_nhan_viec !== 'DA_THU_HOI';

                return (
                  <tr key={a.ma_phan_cong} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3 text-slate-400 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F172A]">
                        {a.cong_viec?.ten_cong_viec ?? a.ma_cong_viec}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400">{a.ma_cong_viec}</span>
                        {a.cong_viec?.muc_do_uu_tien && (
                          <PriorityBadge priority={a.cong_viec.muc_do_uu_tien} />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {getInitials(a.nguoi_dung?.ho_ten)}
                        </div>
                        <span className="font-semibold text-slate-800">
                          {a.nguoi_dung?.ho_ten ?? a.ma_nguoi_dung}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full font-bold ${raci.cls}`}>
                        {raci.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-700">{a.gio_phan_bo}h</td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] font-semibold whitespace-nowrap">
                        {a.trang_thai_nhan_viec === 'CHO_XAC_NHAN'
                          ? 'Chờ xác nhận'
                          : a.trang_thai_nhan_viec === 'DA_NHAN_VIEC'
                            ? 'Đã nhận việc'
                            : a.trang_thai_nhan_viec === 'DA_CHUYEN_GIAO'
                              ? 'Đã chuyển giao'
                              : a.trang_thai_nhan_viec === 'DA_THU_HOI'
                                ? 'Đã thu hồi'
                                : 'Xin điều chỉnh'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {canModify && (
                        <>
                          <button
                            type="button"
                            onClick={() => setTransferTarget(a)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E0ECFF] hover:bg-[#C7DCFF] text-[#1D4ED8] font-bold transition-colors"
                          >
                            <ArrowRightLeft className="w-3 h-3" /> Chuyển giao
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRevoke(a.ma_phan_cong)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] font-bold transition-colors"
                          >
                            <Ban className="w-3 h-3" /> Thu hồi
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredAssignments.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                    Chưa có phân công nào phù hợp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Chuyển giao */}
      {transferTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ArrowRightLeft className="w-4 h-4" />
                <span>Chuyển giao công việc</span>
              </div>
              <button type="button" onClick={() => setTransferTarget(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nhân sự nhận thay</label>
                <select
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                >
                  {users.map((u) => (
                    <option key={u.ma_nguoi_dung} value={u.ma_nguoi_dung}>
                      {u.ho_ten}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Lý do chuyển giao *
                </label>
                <textarea
                  rows={3}
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  placeholder="VD: Điều chuyển hỗ trợ dự án khẩn cấp..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTransferTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => void handleTransfer()}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white font-semibold shadow-sm"
                >
                  Xác nhận chuyển
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
