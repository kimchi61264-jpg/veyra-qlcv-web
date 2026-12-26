import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  Hourglass,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { PriorityBadge, RequestStatusBadge } from '../../components/StatusBadge';
import { extractApiErrorMessage } from '../../lib/apiClient';
import type { MucDoUuTien, PhanLoaiCongViec, ProjectItem, RequestItem, WorkGroupItem } from '../../types/qlcv';
import { CreateRequestModal, IntakeRequestModal, RequestDetailModal } from './components/RequestModals';
import { requestsApi } from './requests.api';

export function RequestsPage() {
  const { user, isManagerOrAdmin } = useAuth();
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [groups, setGroups] = useState<WorkGroupItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [quickTab, setQuickTab] = useState<'ALL' | 'MINE' | 'PENDING' | 'DONE'>('ALL');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [nguonYeuCau, setNguonYeuCau] = useState('PHONG_BAN');
  const [maLoai, setMaLoai] = useState('');
  const [phanLoai, setPhanLoai] = useState<PhanLoaiCongViec>('THUONG_XUYEN');
  const [uuTien, setUuTien] = useState<MucDoUuTien>('TRUNG_BINH');
  const [taiLieuUrl, setTaiLieuUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [detailTarget, setDetailTarget] = useState<RequestItem | null>(null);
  const [intakeTarget, setIntakeTarget] = useState<RequestItem | null>(null);
  const [intakeNote, setIntakeNote] = useState('Đã thẩm định và tiếp nhận triển khai');
  const [createTaskNow, setCreateTaskNow] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [durationNgay, setDurationNgay] = useState(5);

  const loadData = useCallback(async () => {
    try {
      const res = await requestsApi.fetchAll();
      setRequests(res.requests);
      setGroups(res.workGroups);
      const firstType = res.workGroups[0]?.loai_cong_viecs[0]?.ma_loai;
      if (firstType) setMaLoai((prev) => prev || firstType);
      setProjects(res.projects);
      if (res.projects[0]) setSelectedProjectId((prev) => prev || res.projects[0].ma_du_an);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, lastEventTick]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      setTaiLieuUrl(await requestsApi.uploadFile(file));
      pushToast('Đã tải tệp đính kèm lên hệ thống', 'success');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await requestsApi.createRequest({ nguon_yeu_cau: nguonYeuCau, tieu_de: tieuDe, noi_dung: noiDung, ma_loai: maLoai, phan_loai: phanLoai, muc_do_uu_tien: uuTien, tai_lieu_url: taiLieuUrl || null });
      pushToast('Đã gửi phiếu yêu cầu thành công', 'success');
      setTieuDe('');
      setNoiDung('');
      setTaiLieuUrl('');
      setShowCreate(false);
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleIntake = async (trangThai: 'DA_TIEP_NHAN' | 'TU_CHOI') => {
    if (!intakeTarget) return;
    if (trangThai === 'TU_CHOI' && !intakeNote.trim()) {
      pushToast('Vui lòng nhập lý do từ chối phiếu yêu cầu', 'error');
      return;
    }
    try {
      await requestsApi.intakeRequest(intakeTarget.ma_yeu_cau, {
        trang_thai: trangThai,
        phan_hoi_tham_dinh: intakeNote,
        create_task_now: trangThai === 'DA_TIEP_NHAN' ? createTaskNow : false,
        ma_du_an: selectedProjectId || null,
        duration_ngay: durationNgay,
        gio_du_kien_kh: durationNgay * 8
      });
      pushToast(trangThai === 'DA_TIEP_NHAN' ? 'Đã duyệt tiếp nhận yêu cầu' : 'Đã từ chối yêu cầu', 'success');
      setIntakeTarget(null);
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const allTypes = groups.flatMap((g) => g.loai_cong_viecs);
  const filteredRequests = requests.filter((r) => {
    const q = searchQuery.trim().toLowerCase();
    const matchQ = !q || r.tieu_de.toLowerCase().includes(q) || r.ma_yeu_cau.toLowerCase().includes(q);
    const createdDay = r.ngay_tao.slice(0, 10);
    const matchTab = quickTab === 'ALL' ? true : quickTab === 'MINE' ? r.ma_nguoi_tao === user?.ma_nguoi_dung : quickTab === 'PENDING' ? r.trang_thai === 'CHO_TIEP_NHAN' : r.trang_thai === 'HOAN_THANH' || r.trang_thai === 'DA_TIEP_NHAN';
    return matchQ && (statusFilter === 'ALL' || r.trang_thai === statusFilter) && (priorityFilter === 'ALL' || r.muc_do_uu_tien === priorityFilter) && (typeFilter === 'ALL' || r.ma_loai === typeFilter) && (!fromDate || createdDay >= fromDate) && (!toDate || createdDay <= toDate) && matchTab;
  });

  const summaryCards = [
    { label: 'Tổng yêu cầu', value: requests.length, sub: '↑ Toàn bộ phiếu', subCls: 'text-[#15803D]', cardCls: 'bg-gradient-to-b from-[#F0F7FF] to-[#E3EEFF] border-[#CFE1FF]', icon: FileText, iconCls: 'bg-[#1D7AFC] text-white' },
    { label: 'Đã xử lý / Duyệt', value: requests.filter((r) => r.trang_thai === 'HOAN_THANH' || r.trang_thai === 'DA_TIEP_NHAN').length, sub: '↑ Đã tiếp nhận', subCls: 'text-[#15803D]', cardCls: 'bg-gradient-to-b from-[#EEFCF4] to-[#DCF7E8] border-[#BCEFD2]', icon: CheckCircle2, iconCls: 'bg-[#16A34A] text-white' },
    { label: 'Đang triển khai', value: requests.filter((r) => r.trang_thai === 'DANG_TRIEN_KHAI').length, sub: '↑ Đang thực hiện', subCls: 'text-[#1D7AFC]', cardCls: 'bg-gradient-to-b from-[#EFF6FF] to-[#E0ECFF] border-[#C7DCFF]', icon: Clock, iconCls: 'bg-[#2563EB] text-white' },
    { label: 'Chờ duyệt', value: requests.filter((r) => r.trang_thai === 'CHO_TIEP_NHAN').length, sub: 'Chờ thẩm định', subCls: 'text-[#B45309]', cardCls: 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF2CC] border-[#FDE68A]', icon: Hourglass, iconCls: 'bg-[#F59E0B] text-white' },
    { label: 'Từ chối / Bổ sung', value: requests.filter((r) => r.trang_thai === 'TU_CHOI' || r.trang_thai === 'CAN_BO_SUNG').length, sub: 'Cần xem lại', subCls: 'text-[#DC2626]', cardCls: 'bg-gradient-to-b from-[#FFF1F2] to-[#FFE2E5] border-[#FECDD3]', icon: AlertCircle, iconCls: 'bg-[#EF4444] text-white' }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">Tiếp nhận & Tạo Yêu cầu</h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">Quản lý phiếu yêu cầu và theo dõi tiến độ xử lý theo thời gian thực</p>
          </div>
        </div>
        <button type="button" onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm self-start sm:self-auto transition-all">
          <Plus className="w-4 h-4" /> <span>Tạo Phiếu Yêu cầu mới</span>
        </button>
      </div>

      <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-3 shadow-sm flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Nhập mã phiếu hoặc tiêu đề..." className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-1.5 text-xs" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả trạng thái</option>
          <option value="CHO_TIEP_NHAN">Chờ tiếp nhận</option>
          <option value="DA_TIEP_NHAN">Đã tiếp nhận</option>
          <option value="DANG_TRIEN_KHAI">Đang triển khai</option>
          <option value="HOAN_THANH">Hoàn thành</option>
          <option value="TU_CHOI">Từ chối</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả mức ưu tiên</option>
          <option value="KHAN_CAP">Khẩn cấp</option>
          <option value="CAO">Cao</option>
          <option value="TRUNG_BINH">Trung bình</option>
          <option value="THAP">Thấp</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả loại yêu cầu</option>
          {allTypes.map((t) => <option key={t.ma_loai} value={t.ma_loai}>{t.ten_loai}</option>)}
        </select>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
          <span>→</span>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs" />
        </div>
        <button type="button" onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); setPriorityFilter('ALL'); setTypeFilter('ALL'); setFromDate(''); setToDate(''); setQuickTab('ALL'); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600">
          <RotateCcw className="w-3.5 h-3.5" /> <span>Đặt lại</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`rounded-2xl border p-4 shadow-sm flex items-center gap-3.5 ${card.cardCls}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${card.iconCls}`}><Icon className="w-5 h-5" /></div>
              <div>
                <div className="text-xs font-semibold text-slate-600">{card.label}</div>
                <div className="text-2xl font-extrabold text-[#0F172A] leading-tight">{card.value}</div>
                <div className={`text-[11px] font-bold ${card.subCls}`}>{card.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 bg-white/80 p-1 rounded-full border border-blue-100 shadow-sm">
          {[{ id: 'ALL', label: 'Tất cả yêu cầu' }, { id: 'MINE', label: 'Của tôi' }, { id: 'PENDING', label: 'Chờ duyệt' }, { id: 'DONE', label: 'Đã xử lý' }].map((t) => (
            <button key={t.id} type="button" onClick={() => setQuickTab(t.id as 'ALL' | 'MINE' | 'PENDING' | 'DONE')} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${quickTab === t.id ? 'bg-[#1D7AFC] text-white shadow-sm' : 'text-slate-600'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-xl bg-white border border-blue-100 p-1 shadow-sm">
          <button type="button" onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-blue-50 text-[#1D7AFC]' : 'text-slate-400'}`}><List className="w-4 h-4" /></button>
          <button type="button" onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-blue-50 text-[#1D7AFC]' : 'text-slate-400'}`}><LayoutGrid className="w-4 h-4" /></button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
              <tr><th className="px-4 py-3.5 w-10">#</th><th className="px-4 py-3.5">Mã phiếu</th><th className="px-4 py-3.5">Tiêu đề yêu cầu</th><th className="px-4 py-3.5">Loại yêu cầu</th><th className="px-4 py-3.5">Người gửi</th><th className="px-4 py-3.5">Mức ưu tiên</th><th className="px-4 py-3.5">Trạng thái</th><th className="px-4 py-3.5">Thời gian tạo</th><th className="px-4 py-3.5 text-right">Thao tác</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.map((r, idx) => (
                <tr key={r.ma_yeu_cau} className="hover:bg-blue-50/30">
                  <td className="px-4 py-3.5 text-slate-400 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3.5 font-bold text-[#1D7AFC] whitespace-nowrap">{r.ma_yeu_cau}</td>
                  <td className="px-4 py-3.5 font-semibold text-[#0F172A] max-w-[260px] truncate">{r.tieu_de}</td>
                  <td className="px-4 py-3.5 text-slate-600">{r.loai_cong_viec?.ten_loai ?? r.ma_loai}</td>
                  <td className="px-4 py-3.5 text-slate-700 font-medium">{r.nguoi_tao?.ho_ten ?? r.ten_khach_hang ?? 'Khách ngoài'}</td>
                  <td className="px-4 py-3.5"><PriorityBadge priority={r.muc_do_uu_tien} /></td>
                  <td className="px-4 py-3.5"><RequestStatusBadge status={r.trang_thai} /></td>
                  <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">{r.ngay_tao.slice(0, 16).replace('T', ' ')}</td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onClick={() => setDetailTarget(r)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 inline-flex"><Eye className="w-4 h-4" /></button>
                    {isManagerOrAdmin && r.trang_thai === 'CHO_TIEP_NHAN' && (
                      <button type="button" onClick={() => setIntakeTarget(r)} className="px-3 py-1.5 rounded-lg bg-[#1D7AFC] text-white font-semibold">Thẩm định</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRequests.map((r) => (
            <div key={r.ma_yeu_cau} className="bg-white/95 rounded-2xl border border-blue-100/80 p-4 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2"><span className="text-xs font-bold text-[#1D7AFC]">{r.ma_yeu_cau}</span><RequestStatusBadge status={r.trang_thai} /></div>
                <h3 className="font-bold text-sm text-[#0F172A]">{r.tieu_de}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{r.noi_dung}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <PriorityBadge priority={r.muc_do_uu_tien} />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setDetailTarget(r)} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">Chi tiết</button>
                  {isManagerOrAdmin && r.trang_thai === 'CHO_TIEP_NHAN' && <button type="button" onClick={() => setIntakeTarget(r)} className="px-3 py-1 rounded-lg bg-[#1D7AFC] text-white text-xs font-semibold">Thẩm định</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateRequestModal open={showCreate} onClose={() => setShowCreate(false)} onSubmit={(e) => void handleCreate(e)} tieuDe={tieuDe} setTieuDe={setTieuDe} nguonYeuCau={nguonYeuCau} setNguonYeuCau={setNguonYeuCau} maLoai={maLoai} setMaLoai={setMaLoai} allTypes={allTypes} phanLoai={phanLoai} setPhanLoai={setPhanLoai} uuTien={uuTien} setUuTien={setUuTien} noiDung={noiDung} setNoiDung={setNoiDung} uploading={uploading} taiLieuUrl={taiLieuUrl} onUpload={(e) => void handleUpload(e)} />
      <IntakeRequestModal target={intakeTarget} onClose={() => setIntakeTarget(null)} projects={projects} createTaskNow={createTaskNow} setCreateTaskNow={setCreateTaskNow} selectedProjectId={selectedProjectId} setSelectedProjectId={setSelectedProjectId} durationNgay={durationNgay} setDurationNgay={setDurationNgay} intakeNote={intakeNote} setIntakeNote={setIntakeNote} onIntake={(st) => void handleIntake(st)} />
      <RequestDetailModal target={detailTarget} onClose={() => setDetailTarget(null)} />
    </div>
  );
}
