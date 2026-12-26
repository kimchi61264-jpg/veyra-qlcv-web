import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Download,
  Hourglass,
  Layers,
  ListChecks,
  Megaphone,
  PieChart,
  Play,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { ACCESS_TOKEN_KEY, ApiSuccessResponse, apiClient, extractApiErrorMessage } from '../../lib/apiClient';
import type { DashboardSummary } from '../../types/qlcv';

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const PROGRESS_BAR_COLORS = [
  'bg-[#1D7AFC]',
  'bg-[#16A34A]',
  'bg-[#8B5CF6]',
  'bg-[#F59E0B]',
  'bg-[#0EA5E9]'
];

export function DashboardPage() {
  const { isAdmin } = useAuth();
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projectFilter, setProjectFilter] = useState<'ALL' | 'IN_PROGRESS' | 'DONE'>('ALL');
  const [periodLabel, setPeriodLabel] = useState('Tháng 12/2026');

  const loadDashboard = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const res = await apiClient.get<ApiSuccessResponse<DashboardSummary>>('/reports/dashboard');
        setData(res.data.data);
      } catch (err) {
        pushToast(extractApiErrorMessage(err, 'Không tải được dữ liệu Dashboard'), 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    void loadDashboard(false);
  }, [loadDashboard, lastEventTick]);

  const handleExportCsv = async () => {
    try {
      const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      const res = await fetch(`${baseURL}/reports/export-csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Xuất báo cáo thất bại');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `baocao_qlcv_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('Đã xuất báo cáo Excel (CSV)', 'success');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  if (loading && !data) {
    return <div className="p-10 text-center text-slate-500 text-sm">Đang tải Dashboard Tổng quan...</div>;
  }

  const kpi = data?.kpi;
  const totalCount = kpi?.totalTasks ?? 0;
  const denom = totalCount > 0 ? totalCount : 1;
  const doneCount = kpi?.completedTasks ?? 0;
  const inProgCount = kpi?.inProgressTasks ?? 0;
  const overdueCount = kpi?.overdueTasks ?? 0;
  const otherCount = kpi?.otherTasks ?? Math.max(0, totalCount - doneCount - inProgCount - overdueCount);

  const donePct = Number(((doneCount / denom) * 100).toFixed(1));
  const inProgPct = Number(((inProgCount / denom) * 100).toFixed(1));
  const overduePct = Number(((overdueCount / denom) * 100).toFixed(1));
  const otherPct = Number(Math.max(0, 100 - donePct - inProgPct - overduePct).toFixed(1));

  // 8 pastel-tinted KPI cards matching the exact mockup palette
  const kpiCards = [
    {
      label: 'Tổng công việc',
      value: totalCount.toLocaleString('vi-VN'),
      sub: '↑ Toàn hệ thống',
      subCls: 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#F0F7FF] to-[#E3EEFF] border-[#CFE1FF]',
      icon: ListChecks,
      iconCls: 'bg-[#1D7AFC] text-white'
    },
    {
      label: 'Hoàn thành',
      value: doneCount.toLocaleString('vi-VN'),
      sub: `↑ ${donePct}% tổng số`,
      subCls: 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#EEFCF4] to-[#DCF7E8] border-[#BCEFD2]',
      icon: Check,
      iconCls: 'bg-[#16A34A] text-white'
    },
    {
      label: 'Đang thực hiện',
      value: inProgCount.toLocaleString('vi-VN'),
      sub: `↑ ${inProgPct}% đang chạy`,
      subCls: 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#EFF6FF] to-[#E0ECFF] border-[#C7DCFF]',
      icon: Play,
      iconCls: 'bg-[#2563EB] text-white'
    },
    {
      label: 'Quá hạn SLA',
      value: overdueCount.toLocaleString('vi-VN'),
      sub: overdueCount > 0 ? `↓ ${overduePct}% cần xử lý` : '↑ Đúng hạn',
      subCls: overdueCount > 0 ? 'text-[#DC2626]' : 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#FFF1F2] to-[#FFE2E5] border-[#FECDD3]',
      icon: AlertCircle,
      iconCls: 'bg-[#EF4444] text-white'
    },
    {
      label: 'Tiến độ TB',
      value: `${kpi?.avgProgress ?? 0}%`,
      sub: '↑ Trung bình WBS',
      subCls: 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#F5F3FF] to-[#EAE4FF] border-[#DDD6FE]',
      icon: TrendingUp,
      iconCls: 'bg-[#7C3AED] text-white'
    },
    {
      label: 'Kế hoạch / Thực tế',
      value: `${kpi?.totalPlannedHours ?? 0}h / ${kpi?.totalActualHours ?? 0}h`,
      sub: '↑ Giờ công',
      subCls: 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF2CC] border-[#FDE68A]',
      icon: Clock,
      iconCls: 'bg-[#F59E0B] text-white'
    },
    {
      label: 'Yêu cầu chờ duyệt',
      value: (kpi?.pendingRequests ?? 0).toLocaleString('vi-VN'),
      sub: (kpi?.pendingRequests ?? 0) > 0 ? '↓ Chờ tiếp nhận' : '↑ Đã xử lý hết',
      subCls: (kpi?.pendingRequests ?? 0) > 0 ? 'text-[#DC2626]' : 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#ECFEFF] to-[#D7F8FC] border-[#A5F3FC]',
      icon: Hourglass,
      iconCls: 'bg-[#06B6D4] text-white'
    },
    {
      label: 'Vấn đề đang mở',
      value: (kpi?.openIssues ?? 0).toLocaleString('vi-VN'),
      sub: (kpi?.openIssues ?? 0) > 0 ? '↓ Cần điều phối' : '↑ Ổn định',
      subCls: (kpi?.openIssues ?? 0) > 0 ? 'text-[#DC2626]' : 'text-[#15803D]',
      cardCls: 'bg-gradient-to-b from-[#F5F3FF] to-[#EAE5FF] border-[#DDD6FE]',
      icon: AlertTriangle,
      iconCls: 'bg-[#8B5CF6] text-white'
    }
  ];

  const filteredProjects = (data?.projectProgress ?? []).filter((p) => {
    if (projectFilter === 'DONE') return p.avgProgress >= 100;
    if (projectFilter === 'IN_PROGRESS') return p.avgProgress < 100;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">Dashboard Tổng quan</h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">Bức tranh vận hành theo thời gian thực</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 bg-white border border-blue-100 rounded-xl px-3.5 py-2 text-xs font-medium text-[#0C2B64] shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-[#0B3B8C]" />
            <select
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              className="bg-transparent focus:outline-none font-bold"
            >
              <option value="Tháng 12/2026">Tháng 12/2026</option>
              <option value="Quý 4/2026">Quý 4/2026</option>
              <option value="Toàn thời gian">Toàn thời gian</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void handleExportCsv()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Xuất báo cáo Excel</span>
          </button>

          <button
            type="button"
            onClick={() => void loadDashboard(true)}
            className="w-9 h-9 rounded-xl bg-white border border-blue-100 text-slate-600 hover:bg-blue-50 shadow-sm flex items-center justify-center"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* 8 Pastel-Tinted KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${card.cardCls}`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 shadow-sm ${card.iconCls}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-700 leading-tight truncate">
                  {card.label}
                </span>
              </div>
              <div className="mt-2.5 text-xl font-extrabold text-[#0F172A] tracking-tight text-center truncate">
                {card.value}
              </div>
              <div className={`mt-1 text-[11px] font-bold text-center ${card.subCls}`}>
                {card.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Chart */}
        <div className="lg:col-span-5 bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)]">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-full bg-[#1D7AFC] text-white flex items-center justify-center shadow-sm">
              <PieChart className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-[#0F172A]">Tỷ trọng trạng thái công việc</h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="14.2" fill="none" stroke="#E2E8F0" strokeWidth="4.6" />
                <circle
                  cx="18"
                  cy="18"
                  r="14.2"
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="4.6"
                  strokeDasharray={`${donePct} ${100 - donePct}`}
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14.2"
                  fill="none"
                  stroke="#1D7AFC"
                  strokeWidth="4.6"
                  strokeDasharray={`${inProgPct} ${100 - inProgPct}`}
                  strokeDashoffset={-donePct}
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14.2"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="4.6"
                  strokeDasharray={`${overduePct} ${100 - overduePct}`}
                  strokeDashoffset={-(donePct + inProgPct)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-extrabold text-[#0F172A]">{donePct}%</span>
                <span className="text-[11px] text-slate-500 font-medium">Hoàn thành</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              {[
                { label: 'Hoàn thành', count: doneCount, pct: donePct, dot: 'bg-[#16A34A]' },
                { label: 'Đang thực hiện', count: inProgCount, pct: inProgPct, dot: 'bg-[#1D7AFC]' },
                { label: 'Quá hạn', count: overdueCount, pct: overduePct, dot: 'bg-[#EF4444]' },
                { label: 'Khác', count: otherCount, pct: otherPct, dot: 'bg-slate-300' }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                    <span>{item.label}</span>
                  </div>
                  <span className="font-bold text-[#0F172A]">
                    {item.count} <span className="text-slate-400 font-medium">({item.pct}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Progress Bars */}
        <div className="lg:col-span-7 bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#1D7AFC] text-white flex items-center justify-center shadow-sm">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-[#0F172A]">Tiến độ theo dự án</h2>
            </div>

            <div className="inline-flex rounded-full bg-slate-100 p-1 text-[11px] font-semibold">
              {[
                { id: 'ALL', label: 'Tất cả' },
                { id: 'IN_PROGRESS', label: 'Đang triển khai' },
                { id: 'DONE', label: 'Hoàn thành' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProjectFilter(tab.id as 'ALL' | 'IN_PROGRESS' | 'DONE')}
                  className={`px-3.5 py-1 rounded-full transition-all ${
                    projectFilter === tab.id
                      ? 'bg-[#1D7AFC] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredProjects.map((proj, idx) => {
              const hasOverdue = (proj.overdueTasks ?? 0) > 0;
              const statusBadge = hasOverdue
                ? { text: 'Quá hạn', cls: 'bg-[#FEE2E2] text-[#DC2626]' }
                : proj.avgProgress >= 75
                  ? { text: 'Đúng tiến độ', cls: 'bg-[#DCFCE7] text-[#15803D]' }
                  : { text: 'Cần theo dõi', cls: 'bg-[#FEF3C7] text-[#B45309]' };
              const barCls = hasOverdue
                ? 'bg-[#F59E0B]'
                : PROGRESS_BAR_COLORS[idx % PROGRESS_BAR_COLORS.length];

              return (
                <div key={proj.ma_du_an} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-12 sm:col-span-4 text-xs font-semibold text-slate-800 truncate">
                    {proj.ten_du_an}
                  </div>
                  <div className="col-span-7 sm:col-span-5 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${barCls}`}
                      style={{ width: `${Math.max(4, Math.min(100, proj.avgProgress))}%` }}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-right text-xs font-bold text-[#0F172A]">
                    {proj.avgProgress}%
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-right">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusBadge.cls}`}
                    >
                      {statusBadge.text}
                    </span>
                  </div>
                </div>
              );
            })}
            {filteredProjects.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có dự án nào trong nhóm lọc này.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Staff Performance + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Staff Performance Table */}
        <div className="lg:col-span-7 bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-[#0F172A]">Hiệu suất & Khối lượng Nhân sự</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">Nhân viên</th>
                  <th className="px-3 py-3 text-center">Số việc phụ trách</th>
                  <th className="px-3 py-3 text-center">Hoàn thành đúng hạn</th>
                  <th className="px-3 py-3 text-center">Quá hạn</th>
                  <th className="px-3 py-3 text-center">Tổng giờ phân bổ</th>
                  <th className="px-4 py-3 text-right">Điểm hiệu suất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.staffPerformance ?? []).map((st) => {
                  const onTimePct =
                    st.so_viec_phu_trach > 0
                      ? ((st.hoan_thanh_dung_han / st.so_viec_phu_trach) * 100).toFixed(1)
                      : '100.0';
                  return (
                    <tr key={st.ma_nguoi_dung} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(st.ho_ten)}
                          </div>
                          <div>
                            <div className="font-semibold text-[#0F172A]">{st.ho_ten}</div>
                            <div className="text-[10px] text-slate-400">{st.vai_tro_he_thong}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center font-semibold text-slate-700">
                        {st.so_viec_phu_trach}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="font-semibold text-slate-800">{st.hoan_thanh_dung_han}</span>{' '}
                        <span className="text-[#16A34A] font-bold">({onTimePct}%)</span>
                      </td>
                      <td className="px-3 py-3 text-center font-bold text-[#DC2626]">
                        {st.dang_qua_han}
                      </td>
                      <td className="px-3 py-3 text-center font-semibold text-slate-700">
                        {st.gio_phan_bo}h
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`inline-block px-3 py-0.5 rounded-full font-bold ${
                            st.diem_hieu_suat >= 80
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : st.diem_hieu_suat >= 60
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : 'bg-[#FEE2E2] text-[#DC2626]'
                          }`}
                        >
                          {st.diem_hieu_suat.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activities Feed */}
        <div className="lg:col-span-5 bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#E0ECFF] text-[#1D7AFC] flex items-center justify-center">
                <Megaphone className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-[#0F172A]">Hoạt động gần đây</h2>
            </div>
            <Link
              to={isAdmin ? '/admin' : '/workspace'}
              className="text-xs font-semibold text-[#1D7AFC] hover:underline"
            >
              Xem thêm →
            </Link>
          </div>

          <div className="space-y-4">
            {(data?.recentActivities ?? []).map((act, idx) => {
              const dotCls =
                act.hanh_dong.toLowerCase().includes('trễ') ||
                act.hanh_dong.toLowerCase().includes('từ chối')
                  ? 'bg-[#EF4444]'
                  : idx % 3 === 0
                    ? 'bg-[#1D7AFC]'
                    : idx % 3 === 1
                      ? 'bg-[#16A34A]'
                      : 'bg-[#F59E0B]';
              return (
                <div key={act.ma_log} className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${dotCls}`} />
                    <div className="text-xs">
                      <div className="text-[#0F172A] leading-snug">
                        <span className="font-bold">{act.nguoi_thuc_hien}</span>{' '}
                        <span className="text-slate-600">{act.hanh_dong}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {act.bang_tac_dong} • {act.ma_ban_ghi}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {formatRelativeTime(act.thoi_gian)}
                  </span>
                </div>
              );
            })}
            {(data?.recentActivities ?? []).length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                Chưa có hoạt động nào được ghi nhận.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
