import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  Hourglass,
  Kanban,
  ListTodo,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  Search
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { PriorityBadge, TaskStatusBadge } from '../../components/StatusBadge';
import { TaskCommentsModal } from '../../components/TaskCommentsModal';
import { extractApiErrorMessage } from '../../lib/apiClient';
import type { AssignmentItem, TaskItem } from '../../types/qlcv';
import { WorkspaceKanban } from './components/WorkspaceKanban';
import {
  ProgressUpdateModal,
  ReportIssueModal,
  ReviewTaskModal
} from './components/WorkspaceModals';
import { trackingApi } from './tracking.api';

export function WorkspacePage() {
  const { user, isManagerOrAdmin } = useAuth();
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();

  const [view, setView] = useState<'my' | 'list' | 'kanban' | 'calendar'>('my');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [myAssignments, setMyAssignments] = useState<AssignmentItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [progressTask, setProgressTask] = useState<TaskItem | null>(null);
  const [pct, setPct] = useState(50);
  const [hours, setHours] = useState(2);
  const [note, setNote] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitReview, setSubmitReview] = useState(false);

  const [reviewTask, setReviewTask] = useState<TaskItem | null>(null);
  const [reviewNote, setReviewNote] = useState('Công việc đạt yêu cầu, đúng tiến độ.');
  const [issueTask, setIssueTask] = useState<TaskItem | null>(null);
  const [issueReason, setIssueReason] = useState('');
  const [commentTask, setCommentTask] = useState<TaskItem | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const loadData = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await trackingApi.fetchWorkspaceData(user?.ma_nguoi_dung);
      setTasks(res.tasks);
      setMyAssignments(res.myAssignments);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setRefreshing(false);
    }
  }, [user?.ma_nguoi_dung, pushToast]);

  useEffect(() => {
    void loadData(false);
  }, [loadData, lastEventTick]);

  const handleConfirmAssignment = async (maPhanCong: string) => {
    try {
      await trackingApi.confirmAssignment(maPhanCong);
      pushToast('Đã xác nhận nhận việc thành công', 'success');
      void loadData(false);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      setProofUrl(await trackingApi.uploadProof(file));
      pushToast('Đã tải file minh chứng thành công', 'success');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSaveProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressTask) return;
    try {
      await trackingApi.updateProgress({
        ma_cong_viec: progressTask.ma_cong_viec,
        phan_tram_moi: pct,
        so_gio_thuc_te: hours,
        noi_dung_ket_qua: note,
        link_minh_chung: proofUrl || null,
        de_nghi_nghiem_thu: submitReview
      });
      pushToast(submitReview ? 'Đã nộp kết quả chờ kiểm duyệt' : 'Đã cập nhật tiến độ', 'success');
      setProgressTask(null);
      setNote('');
      setProofUrl('');
      void loadData(false);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleReview = async (ketQua: 'DAT' | 'CHUA_DAT') => {
    if (!reviewTask) return;
    try {
      await trackingApi.reviewTask(reviewTask.ma_cong_viec, {
        ket_qua_duyet: ketQua,
        nhan_xet_duyet: reviewNote,
        phan_tram_dieu_chinh: ketQua === 'CHUA_DAT' ? 75 : undefined
      });
      pushToast(ketQua === 'DAT' ? 'Đã duyệt hoàn thành!' : 'Đã yêu cầu làm lại', 'success');
      setReviewTask(null);
      void loadData(false);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleReportIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTask) return;
    try {
      await trackingApi.reportIssue({ ma_cong_viec: issueTask.ma_cong_viec, loai_van_de: 'CHAM_TIEN_DO', muc_do_anh_huong: 'CAO', mo_ta_nguyen_nhan: issueReason });
      pushToast('Đã ghi nhận vấn đề gửi Quản lý điều phối', 'info');
      setIssueTask(null);
      setIssueReason('');
      void loadData(false);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const filteredTasks = tasks.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    const matchQ = !q || t.ten_cong_viec.toLowerCase().includes(q) || t.ma_cong_viec.toLowerCase().includes(q);
    const isOverdue = t.trang_thai !== 'HOAN_THANH' && t.trang_thai !== 'DA_HUY' && t.deadline.slice(0, 10) < todayIso;
    return matchQ && (statusFilter === 'ALL' || t.trang_thai === statusFilter) && (priorityFilter === 'ALL' || t.muc_do_uu_tien === priorityFilter) && (!overdueOnly || isOverdue);
  });

  const kpiCards = [
    { label: 'Việc của tôi', value: myAssignments.length, sub: 'Đang phụ trách', subCls: 'text-[#1D7AFC]', cardCls: 'bg-gradient-to-b from-[#F0F7FF] to-[#E3EEFF] border-[#CFE1FF]', icon: Play, iconCls: 'bg-[#1D7AFC] text-white' },
    { label: 'Đã hoàn thành', value: tasks.filter((t) => t.trang_thai === 'HOAN_THANH').length, sub: 'Đã nghiệm thu', subCls: 'text-[#15803D]', cardCls: 'bg-gradient-to-b from-[#EEFCF4] to-[#DCF7E8] border-[#BCEFD2]', icon: CheckCircle2, iconCls: 'bg-[#16A34A] text-white' },
    { label: 'Đang thực hiện', value: tasks.filter((t) => t.trang_thai === 'DANG_THUC_HIEN').length, sub: 'Đang triển khai', subCls: 'text-[#B45309]', cardCls: 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF2CC] border-[#FDE68A]', icon: Clock, iconCls: 'bg-[#F59E0B] text-white' },
    { label: 'Quá hạn', value: tasks.filter((t) => t.trang_thai !== 'HOAN_THANH' && t.trang_thai !== 'DA_HUY' && t.deadline.slice(0, 10) < todayIso).length, sub: 'Theo dõi SLA', subCls: 'text-[#DC2626]', cardCls: 'bg-gradient-to-b from-[#FFF1F2] to-[#FFE2E5] border-[#FECDD3]', icon: AlertCircle, iconCls: 'bg-[#EF4444] text-white' },
    { label: 'Chờ duyệt', value: tasks.filter((t) => t.trang_thai === 'CHO_KIEM_DUYET').length, sub: 'Chờ nghiệm thu', subCls: 'text-[#7C3AED]', cardCls: 'bg-gradient-to-b from-[#F5F3FF] to-[#EAE4FF] border-[#DDD6FE]', icon: Hourglass, iconCls: 'bg-[#7C3AED] text-white' }
  ];

  const openProgress = (t: TaskItem) => {
    setProgressTask(t);
    setPct(t.phan_tram_hoan_thanh);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">Không gian Thực thi & Theo dõi Tiến độ</h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">Cập nhật tiến độ, quản lý công việc và phối hợp hiệu quả theo thời gian thực</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void loadData(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0C2B64] shadow-sm hover:bg-blue-50">
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#0B3B8C]' : ''}`} /> <span>Làm mới</span>
          </button>
          <button type="button" onClick={() => { const f = tasks.find((t) => t.trang_thai !== 'HOAN_THANH') ?? tasks[0]; if (f) openProgress(f); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm transition-all">
            <Plus className="w-4 h-4" /> <span>Cập nhật nhanh</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[{ id: 'my', label: 'Việc của tôi', icon: Play }, { id: 'list', label: 'Danh sách', icon: ListTodo }, { id: 'kanban', label: 'Kanban Board', icon: Kanban }, { id: 'calendar', label: 'Lịch', icon: Calendar }].map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} type="button" onClick={() => setView(item.id as 'my' | 'list' | 'kanban' | 'calendar')} className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${view === item.id ? 'bg-[#0B3B8C] text-white shadow-sm' : 'bg-white/95 text-[#0C2B64] border border-blue-100 hover:bg-blue-50'}`}>
              <Icon className="w-3.5 h-3.5" /> <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-3 shadow-sm flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Tìm theo tên/mã việc..." className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-1.5 text-xs" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả trạng thái</option>
          <option value="MOI_TAO">Mới tạo</option>
          <option value="DA_GIAO">Đã giao</option>
          <option value="DANG_THUC_HIEN">Đang thực hiện</option>
          <option value="CHO_KIEM_DUYET">Chờ kiểm duyệt</option>
          <option value="HOAN_THANH">Hoàn thành</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả mức ưu tiên</option>
          <option value="KHAN_CAP">Khẩn cấp</option>
          <option value="CAO">Cao</option>
          <option value="TRUNG_BINH">Trung bình</option>
          <option value="THAP">Thấp</option>
        </select>
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/60 text-xs font-bold text-[#DC2626] cursor-pointer">
          <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} className="accent-red-600" />
          <AlertCircle className="w-3.5 h-3.5" /> <span>Chỉ việc quá hạn</span>
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-2xl border p-3.5 shadow-sm flex items-center gap-3 ${card.cardCls}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${card.iconCls}`}><Icon className="w-4 h-4" /></div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-600 truncate">{card.label}</div>
                <div className="text-xl font-extrabold text-[#0F172A] leading-tight">{card.value}</div>
                <div className={`text-[10px] font-bold truncate ${card.subCls}`}>{card.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {view === 'my' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myAssignments.map((a) => {
            const t = tasks.find((tk) => tk.ma_cong_viec === a.ma_cong_viec);
            return (
              <div key={a.ma_phan_cong} className="bg-white/95 rounded-2xl border border-blue-100/80 p-4 shadow-sm flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold text-[#1D4ED8] bg-[#E8F1FE] px-2.5 py-0.5 rounded-full">{a.vai_tro_trong_task}</span>
                    {t && <TaskStatusBadge status={t.trang_thai} />}
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A]">{a.cong_viec?.ten_cong_viec ?? a.ma_cong_viec}</h3>
                  <div className="text-xs text-slate-500 mt-1">Hạn chót: {a.cong_viec?.deadline.slice(0, 10)} • {a.gio_phan_bo}h</div>
                </div>
                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  {a.trang_thai_nhan_viec === 'CHO_XAC_NHAN' && (
                    <button type="button" onClick={() => void handleConfirmAssignment(a.ma_phan_cong)} className="w-full py-2 rounded-xl bg-[#16A34A] text-white text-xs font-bold">1. Xác nhận nhận việc</button>
                  )}
                  {t && (
                    <>
                      <button type="button" onClick={() => openProgress(t)} className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white text-xs font-bold">Cập nhật / Nộp bài</button>
                      <button type="button" onClick={() => setIssueTask(t)} className="px-3 py-2 rounded-xl bg-[#FEE2E2] text-[#DC2626] text-xs font-bold">Báo vướng</button>
                      <button type="button" onClick={() => setCommentTask(t)} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Trao đổi</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {myAssignments.length === 0 && <div className="col-span-full bg-white/95 rounded-2xl border border-blue-100 p-10 text-center text-xs text-slate-400">Bạn chưa có phân công công việc nào.</div>}
        </div>
      )}

      {view === 'list' && (
        <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
              <tr><th className="px-4 py-3.5">Công việc</th><th className="px-3 py-3.5">Ưu tiên</th><th className="px-3 py-3.5">Deadline</th><th className="px-3 py-3.5">Trạng thái</th><th className="px-3 py-3.5 text-right">Tiến độ</th><th className="px-4 py-3.5 text-right">Thao tác</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.map((t) => (
                <tr key={t.ma_cong_viec} className="hover:bg-blue-50/30">
                  <td className="px-4 py-3"><div className="font-bold text-[#0F172A]">{t.ten_cong_viec}</div><div className="text-[11px] text-slate-400">{t.ma_cong_viec}</div></td>
                  <td className="px-3 py-3"><PriorityBadge priority={t.muc_do_uu_tien} /></td>
                  <td className="px-3 py-3 text-slate-600">{t.deadline.slice(0, 10)}</td>
                  <td className="px-3 py-3"><TaskStatusBadge status={t.trang_thai} /></td>
                  <td className="px-3 py-3 text-right font-bold text-[#1D7AFC]">{t.phan_tram_hoan_thanh}%</td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button type="button" onClick={() => setCommentTask(t)} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Thảo luận</button>
                    <button type="button" onClick={() => openProgress(t)} className="px-2.5 py-1 rounded-lg bg-[#E8F1FE] text-[#1D4ED8] font-semibold">Cập nhật</button>
                    {isManagerOrAdmin && t.trang_thai === 'CHO_KIEM_DUYET' && <button type="button" onClick={() => setReviewTask(t)} className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white font-semibold">Nghiệm thu</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'kanban' && <WorkspaceKanban tasks={filteredTasks} isManagerOrAdmin={isManagerOrAdmin} onOpenProgress={openProgress} onOpenComment={setCommentTask} onOpenReview={setReviewTask} />}

      {view === 'calendar' && (
        <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...filteredTasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).map((t) => (
            <div key={t.ma_cong_viec} onClick={() => setCommentTask(t)} className="p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-blue-50/40 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1D7AFC]">{t.deadline.slice(0, 10)}</div>
                <div className="text-sm font-bold text-[#0F172A] truncate">{t.ten_cong_viec}</div>
              </div>
              <TaskStatusBadge status={t.trang_thai} />
            </div>
          ))}
        </div>
      )}

      <ProgressUpdateModal task={progressTask} onClose={() => setProgressTask(null)} onSubmit={(e) => void handleSaveProgress(e)} pct={pct} setPct={setPct} hours={hours} setHours={setHours} note={note} setNote={setNote} proofUrl={proofUrl} uploadingProof={uploadingProof} onUploadProof={(e) => void handleProofUpload(e)} submitReview={submitReview} setSubmitReview={setSubmitReview} />
      <ReviewTaskModal task={reviewTask} onClose={() => setReviewTask(null)} reviewNote={reviewNote} setReviewNote={setReviewNote} onReview={(kq) => void handleReview(kq)} />
      <ReportIssueModal task={issueTask} onClose={() => setIssueTask(null)} issueReason={issueReason} setIssueReason={setIssueReason} onSubmit={(e) => void handleReportIssue(e)} />
      {commentTask && <TaskCommentsModal task={commentTask} onClose={() => setCommentTask(null)} />}
    </div>
  );
}
