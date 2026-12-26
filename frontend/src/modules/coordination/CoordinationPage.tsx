import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { ApiSuccessResponse, apiClient, extractApiErrorMessage } from '../../lib/apiClient';
import type { IssueItem, TaskItem } from '../../types/qlcv';

const COORD_OPTIONS = [
  { id: 'GUI_NHAC_VIEC', label: 'Gửi nhắc việc khẩn', icon: BellRing },
  { id: 'YEU_CAU_LAM_LAI', label: 'Yêu cầu làm lại', icon: RotateCcw },
  { id: 'DIEU_CHINH_DEADLINE', label: 'Gia hạn Deadline', icon: Calendar },
  { id: 'BO_SUNG_NGUON_LUC', label: 'Bổ sung nguồn lực', icon: Users }
] as const;

export function CoordinationPage() {
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [scanning, setScanning] = useState(false);

  const [maCongViec, setMaCongViec] = useState('');
  const [phuongAn, setPhuongAn] = useState('GUI_NHAC_VIEC');
  const [nguyenNhan, setNguyenNhan] = useState(
    'Do nhân sự phụ trách bận dự án khác, cần đôn đốc kịp tiến độ.'
  );
  const [newDeadline, setNewDeadline] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [issRes, taskRes] = await Promise.all([
        apiClient.get<ApiSuccessResponse<IssueItem[]>>('/coordination/issues'),
        apiClient.get<ApiSuccessResponse<TaskItem[]>>('/planning/tasks')
      ]);
      setIssues(issRes.data.data);
      setTasks(taskRes.data.data);
      if (taskRes.data.data[0]) setMaCongViec((p) => p || taskRes.data.data[0].ma_cong_viec);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, lastEventTick]);

  const handleScanSla = async () => {
    setScanning(true);
    try {
      const res = await apiClient.post<
        ApiSuccessResponse<{ overdueFound: number; newAlertsCreated: number }>
      >('/coordination/scan');
      pushToast(
        `Quét SLA xong: ${res.data.data.overdueFound} trễ hạn, ${res.data.data.newAlertsCreated} cảnh báo mới`,
        'info'
      );
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/coordination/execute', {
        ma_cong_viec: maCongViec,
        loai_van_de: 'CHAM_TIEN_DO',
        phuong_an_dieu_phoi: phuongAn,
        mo_ta_nguyen_nhan: nguyenNhan,
        new_deadline: phuongAn === 'DIEU_CHINH_DEADLINE' ? newDeadline : null
      });
      pushToast('Đã thực thi phương án điều phối & lưu vết', 'success');
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleClose = async (maDieuPhoi: string) => {
    try {
      await apiClient.patch(`/coordination/${maDieuPhoi}/close`, {
        ket_qua_khac_phuc: 'Đã xử lý xong và ổn định tiến độ'
      });
      pushToast('Đã đóng hồ sơ điều phối', 'success');
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const openIssues = issues.filter((i) => i.trang_thai !== 'DA_XU_LY_XONG');
  const closedIssues = issues.filter((i) => i.trang_thai === 'DA_XU_LY_XONG');
  const overdueIssues = openIssues.filter((i) => i.loai_van_de === 'CHAM_TIEN_DO').length;
  const overloadIssues = openIssues.filter((i) => i.loai_van_de === 'QUA_TAI').length;
  const slaRate =
    tasks.length > 0
      ? Math.max(0, Math.round(((tasks.length - overdueIssues) / tasks.length) * 1000) / 10)
      : 100;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">
              Trung tâm Xử lý & Điều phối SLA
            </h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">
              Giám sát, xử lý kịp thời các vấn đề vi phạm SLA, điều phối nguồn lực hiệu quả
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-blue-100 text-xs font-bold text-[#0C2B64] shadow-sm">
            <Clock className="w-3.5 h-3.5 text-[#0B3B8C]" />
            <span>Cron tự động: 08:00 sáng hằng ngày</span>
          </span>
          <button
            type="button"
            disabled={scanning}
            onClick={() => void handleScanSla()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm transition-all"
          >
            <Zap className={`w-4 h-4 ${scanning ? 'animate-pulse' : ''}`} />
            <span>{scanning ? 'Đang quét...' : 'Quét Trễ hạn & Quá tải ngay'}</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          {
            label: 'Vấn đề đang mở',
            val: openIssues.length,
            icon: Clock,
            card: 'bg-gradient-to-b from-[#F0F7FF] to-[#E3EEFF] border-[#CFE1FF]',
            ic: 'bg-[#1D7AFC] text-white'
          },
          {
            label: 'Tỷ lệ SLA đúng hạn',
            val: `${slaRate}%`,
            icon: CheckCircle2,
            card: 'bg-gradient-to-b from-[#EEFCF4] to-[#DCF7E8] border-[#BCEFD2]',
            ic: 'bg-[#16A34A] text-white'
          },
          {
            label: 'Cảnh báo trễ hạn',
            val: overdueIssues,
            icon: AlertTriangle,
            card: 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF2CC] border-[#FDE68A]',
            ic: 'bg-[#F59E0B] text-white'
          },
          {
            label: 'Quá tải công việc',
            val: overloadIssues,
            icon: Users,
            card: 'bg-gradient-to-b from-[#F5F3FF] to-[#EAE4FF] border-[#DDD6FE]',
            ic: 'bg-[#7C3AED] text-white'
          },
          {
            label: 'Đã khắc phục',
            val: closedIssues.length,
            icon: TrendingUp,
            card: 'bg-gradient-to-b from-[#ECFEFF] to-[#D7F8FC] border-[#A5F3FC]',
            ic: 'bg-[#06B6D4] text-white'
          }
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`rounded-2xl border p-3.5 shadow-sm flex items-center gap-3 ${c.card}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${c.ic}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#0F172A] leading-tight">{c.val}</div>
                <div className="text-[11px] font-semibold text-slate-600">{c.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Thực thi Điều phối */}
        <form
          onSubmit={(e) => void handleExecute(e)}
          className="lg:col-span-5 bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-hidden flex flex-col"
        >
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#0C2B64] to-[#0B3B8C] text-white flex items-center gap-2 font-extrabold text-sm">
            <Settings className="w-4 h-4" />
            <span>Thực thi Điều phối</span>
          </div>

          <div className="p-5 space-y-4 text-xs flex-1">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Chọn công việc gặp sự cố *
              </label>
              <select
                value={maCongViec}
                onChange={(e) => setMaCongViec(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-800"
              >
                {tasks.map((t) => (
                  <option key={t.ma_cong_viec} value={t.ma_cong_viec}>
                    {t.ten_cong_viec} ({t.ma_cong_viec})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Phương án xử lý *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COORD_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = phuongAn === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPhuongAn(opt.id)}
                      className={`rounded-xl border p-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition-all ${
                        active
                          ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4338CA] font-bold shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[10px] leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {phuongAn === 'DIEU_CHINH_DEADLINE' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deadline mới *</label>
                <input
                  type="date"
                  required
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between mb-1">
                <label className="font-semibold text-slate-700">Nguyên nhân *</label>
                <span className="text-[10px] text-slate-400">{nguyenNhan.length}/1000</span>
              </div>
              <textarea
                required
                minLength={3}
                maxLength={1000}
                rows={3}
                value={nguyenNhan}
                onChange={(e) => setNguyenNhan(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="rounded-xl bg-[#F0F7FF] border border-[#CFE1FF] p-3 flex items-start gap-2 text-[11px] text-[#1E40AF]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Lưu vết thay đổi:</strong> Hệ thống sẽ ghi nhận đầy đủ thời gian, người thực hiện và nội dung thay đổi trước → sau.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNguyenNhan('')}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" /> Thực thi Điều phối
              </button>
            </div>
          </div>
        </form>

        {/* Right: Danh sách Vấn đề đang mở */}
        <div className="lg:col-span-7 bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>Danh sách Vấn đề đang mở ({openIssues.length})</span>
            </div>
            <button
              type="button"
              onClick={() => void loadData()}
              className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Làm mới
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Mức độ</th>
                  <th className="px-4 py-3">Vấn đề / Công việc</th>
                  <th className="px-3 py-3">Trạng thái</th>
                  <th className="px-3 py-3">Hạn xử lý</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {openIssues.map((i) => (
                  <tr key={i.ma_dieu_phoi} className="hover:bg-blue-50/30">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold whitespace-nowrap">
                        <AlertCircle className="w-3 h-3" />{' '}
                        {i.loai_van_de === 'CHAM_TIEN_DO'
                          ? 'Chậm tiến độ'
                          : i.loai_van_de === 'QUA_TAI'
                            ? 'Quá tải'
                            : i.loai_van_de === 'TRUNG_LICH'
                              ? 'Trùng lịch'
                              : i.loai_van_de === 'THIEU_NGUON_LUC'
                                ? 'Thiếu nguồn lực'
                                : i.loai_van_de}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0F172A]">
                        {i.cong_viec?.ten_cong_viec ?? i.ma_cong_viec}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        {i.mo_ta_nguyen_nhan}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-semibold text-amber-700 whitespace-nowrap">
                      {i.trang_thai === 'MOI_GHI_NHAN'
                        ? 'Mới ghi nhận'
                        : i.trang_thai === 'DANG_KHAC_PHUC'
                          ? 'Đang khắc phục'
                          : 'Đã xử lý xong'}
                    </td>
                    <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                      {i.cong_viec?.deadline.slice(0, 10) ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleClose(i.ma_dieu_phoi)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B3B8C] hover:bg-[#0C2B64] text-white font-bold shadow-sm whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đóng vấn đề
                      </button>
                    </td>
                  </tr>
                ))}
                {openIssues.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-400">
                      Không có cảnh báo SLA hay vấn đề nào đang mở
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Card: Lịch sử điều phối gần đây */}
      <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-[#0F172A]">
            <Clock className="w-4 h-4 text-[#6366F1]" />
            <span>Lịch sử điều phối gần đây</span>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {closedIssues.length} hồ sơ đã xử lý
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-4 py-2.5">Thời gian</th>
                <th className="px-4 py-2.5">Công việc</th>
                <th className="px-4 py-2.5">Phương án</th>
                <th className="px-4 py-2.5">Kết quả khắc phục</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {closedIssues.slice(0, 6).map((c) => (
                <tr key={c.ma_dieu_phoi}>
                  <td className="px-4 py-2.5 text-slate-500">{c.ngay_ghi_nhan.slice(0, 10)}</td>
                  <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                    {c.cong_viec?.ten_cong_viec ?? c.ma_cong_viec}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                      {c.phuong_an_dieu_phoi ?? c.loai_van_de}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[#15803D] font-semibold">
                    ✓ {c.ket_qua_khac_phuc ?? 'Đã hoàn tất'}
                  </td>
                </tr>
              ))}
              {closedIssues.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                    Chưa có lịch sử điều phối nào được đóng
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
