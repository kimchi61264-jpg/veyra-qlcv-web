import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Folder,
  FolderPlus,
  GitBranch,
  Hourglass,
  ListTree,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useSocket } from '../../app/SocketContext';
import { useToast } from '../../app/ToastContext';
import { PriorityBadge, TaskStatusBadge } from '../../components/StatusBadge';
import { TaskCommentsModal } from '../../components/TaskCommentsModal';
import { extractApiErrorMessage } from '../../lib/apiClient';
import type { CapDoCongViec, MucDoUuTien, ProjectItem, TaskItem, WorkGroupItem } from '../../types/qlcv';
import { PlanningGantt } from './components/PlanningGantt';
import { CreateDepModal, CreateProjectModal, CreateTaskModal } from './components/PlanningModals';
import { planningApi } from './planning.api';

function computeDeadlineIso(startStr: string, days: number): string {
  const dt = new Date(startStr);
  if (isNaN(dt.getTime())) return new Date().toISOString().slice(0, 10);
  dt.setDate(dt.getDate() + Math.max(1, days));
  return dt.toISOString().slice(0, 10);
}

export function PlanningPage() {
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [groups, setGroups] = useState<WorkGroupItem[]>([]);
  const [tab, setTab] = useState<'wbs' | 'gantt'>('wbs');
  const [ganttScale, setGanttScale] = useState<'week' | 'month' | 'quarter'>('week');
  const [zoomFactor, setZoomFactor] = useState(1);

  const [searchText, setSearchText] = useState('');
  const [filterProj, setFilterProj] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDepModal, setShowDepModal] = useState(false);
  const [showProjModal, setShowProjModal] = useState(false);
  const [commentTask, setCommentTask] = useState<TaskItem | null>(null);

  const [tenCongViec, setTenCongViec] = useState('');
  const [moTaTask, setMoTaTask] = useState('');
  const [maDuAn, setMaDuAn] = useState('');
  const [maLoai, setMaLoai] = useState('');
  const [capDo, setCapDo] = useState<CapDoCongViec>('TASK');
  const [maCha, setMaCha] = useState('');
  const [uuTien, setUuTien] = useState<MucDoUuTien>('TRUNG_BINH');
  const [ngayBatDau, setNgayBatDau] = useState(() => new Date().toISOString().slice(0, 10));
  const [durationNgay, setDurationNgay] = useState(5);
  const [deadline, setDeadline] = useState(() => computeDeadlineIso(new Date().toISOString().slice(0, 10), 5));
  const [gioDuKien, setGioDuKien] = useState(16);

  const [predId, setPredId] = useState('');
  const [succId, setSuccId] = useState('');
  const [loaiQuanHe, setLoaiQuanHe] = useState<'FS' | 'SS' | 'FF'>('FS');

  const [tenDuAn, setTenDuAn] = useState('');
  const [moTaDuAn, setMoTaDuAn] = useState('');
  const [projStart, setProjStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [projEnd, setProjEnd] = useState(() => computeDeadlineIso(new Date().toISOString().slice(0, 10), 30));

  const loadData = useCallback(async () => {
    try {
      const res = await planningApi.fetchAll();
      setProjects(res.projects);
      setTasks(res.tasks);
      setGroups(res.workGroups);
      if (res.projects[0]) setMaDuAn((p) => p || res.projects[0].ma_du_an);
      const firstType = res.workGroups[0]?.loai_cong_viecs[0]?.ma_loai;
      if (firstType) setMaLoai((p) => p || firstType);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, lastEventTick]);

  const handleStartOrDurationChange = (nextStart: string, nextDays: number) => {
    setNgayBatDau(nextStart);
    setDurationNgay(nextDays);
    setDeadline(computeDeadlineIso(nextStart, nextDays));
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await planningApi.createProject({ ten_du_an: tenDuAn, mo_ta: moTaDuAn || null, ngay_bat_dau: projStart, ngay_ket_thuc: projEnd });
      pushToast('Đã tạo dự án mới thành công', 'success');
      setTenDuAn('');
      setMoTaDuAn('');
      setShowProjModal(false);
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await planningApi.createTask({
        ma_du_an: maDuAn || null,
        ma_cong_viec_cha: maCha || null,
        cap_do: capDo,
        ten_cong_viec: tenCongViec,
        mo_ta: moTaTask || null,
        ma_loai: maLoai,
        muc_do_uu_tien: uuTien,
        ngay_bat_dau_kh: ngayBatDau,
        duration_ngay: durationNgay,
        deadline,
        gio_du_kien_kh: gioDuKien
      });
      pushToast('Đã tạo công việc WBS mới thành công', 'success');
      setTenCongViec('');
      setMoTaTask('');
      setShowTaskModal(false);
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const handleCreateDep = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await planningApi.createDependency({ ma_cong_viec_truoc: predId, ma_cong_viec_sau: succId, loai_quan_he: loaiQuanHe });
      pushToast(`Đã liên kết phụ thuộc (${loaiQuanHe}) thành công`, 'success');
      setShowDepModal(false);
      void loadData();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  };

  const allTypes = groups.flatMap((g) => g.loai_cong_viecs);
  const todayIso = new Date().toISOString().slice(0, 10);

  const filteredTasks = tasks.filter((t) => {
    const q = searchText.trim().toLowerCase();
    const matchQ = !q || t.ten_cong_viec.toLowerCase().includes(q) || t.ma_cong_viec.toLowerCase().includes(q) || (t.du_an?.ten_du_an ?? '').toLowerCase().includes(q);
    return matchQ && (filterProj === 'ALL' || t.ma_du_an === filterProj) && (filterStatus === 'ALL' || t.trang_thai === filterStatus) && (filterType === 'ALL' || t.ma_loai === filterType);
  });

  const orderedTasks: TaskItem[] = [];
  for (const p of filteredTasks.filter((t) => !t.ma_cong_viec_cha)) {
    orderedTasks.push(p, ...filteredTasks.filter((c) => c.ma_cong_viec_cha === p.ma_cong_viec));
  }
  for (const orphan of filteredTasks) {
    if (!orderedTasks.some((x) => x.ma_cong_viec === orphan.ma_cong_viec)) orderedTasks.push(orphan);
  }

  const kpiCards = [
    { label: 'Tổng Dự án', value: projects.length, sub: 'Đang quản lý', subCls: 'text-[#15803D]', cardCls: 'bg-gradient-to-b from-[#F0F7FF] to-[#E3EEFF] border-[#CFE1FF]', icon: Folder, iconCls: 'bg-[#1D7AFC] text-white' },
    { label: 'Công việc WBS', value: tasks.length, sub: 'Tổng đầu việc', subCls: 'text-[#1D7AFC]', cardCls: 'bg-gradient-to-b from-[#EFF6FF] to-[#E0ECFF] border-[#C7DCFF]', icon: Check, iconCls: 'bg-[#2563EB] text-white' },
    { label: 'Hoàn thành', value: tasks.filter((t) => t.trang_thai === 'HOAN_THANH').length, sub: 'Đã nghiệm thu', subCls: 'text-[#15803D]', cardCls: 'bg-gradient-to-b from-[#EEFCF4] to-[#DCF7E8] border-[#BCEFD2]', icon: CheckCircle2, iconCls: 'bg-[#16A34A] text-white' },
    { label: 'Quá hạn', value: tasks.filter((t) => t.trang_thai !== 'HOAN_THANH' && t.trang_thai !== 'DA_HUY' && t.deadline.slice(0, 10) < todayIso).length, sub: 'Theo dõi SLA', subCls: 'text-[#DC2626]', cardCls: 'bg-gradient-to-b from-[#FFF1F2] to-[#FFE2E5] border-[#FECDD3]', icon: Clock, iconCls: 'bg-[#EF4444] text-white' },
    { label: 'Đang thực hiện', value: tasks.filter((t) => t.trang_thai === 'DANG_THUC_HIEN' || t.trang_thai === 'CHO_KIEM_DUYET').length, sub: 'Đang triển khai', subCls: 'text-[#7C3AED]', cardCls: 'bg-gradient-to-b from-[#F5F3FF] to-[#EAE4FF] border-[#DDD6FE]', icon: Hourglass, iconCls: 'bg-[#7C3AED] text-white' },
    { label: 'Milestone', value: tasks.filter((t) => t.cap_do === 'MILESTONE').length, sub: 'Mốc quan trọng', subCls: 'text-[#1D7AFC]', cardCls: 'bg-gradient-to-b from-[#ECFEFF] to-[#D7F8FC] border-[#A5F3FC]', icon: Flag, iconCls: 'bg-[#0EA5E9] text-white' }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C2B64] to-[#0B3B8C] text-white flex items-center justify-center shadow-sm shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0C2B64]">Lập Kế hoạch WBS & Gantt</h1>
            <p className="text-xs text-[#0C2B64]/70 font-medium">Phân cấp công việc, thiết lập phụ thuộc và theo dõi tiến độ dự án trực quan</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setShowProjModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0C2B64] shadow-sm hover:bg-blue-50">
            <FolderPlus className="w-4 h-4 text-[#0B3B8C]" /> <span>Dự án mới</span>
          </button>
          <button type="button" onClick={() => setShowDepModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0C2B64] shadow-sm hover:bg-blue-50">
            <GitBranch className="w-4 h-4 text-[#0B3B8C]" /> <span>Phụ thuộc FS</span>
          </button>
          <button type="button" onClick={() => setShowTaskModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-extrabold shadow-sm transition-all">
            <Plus className="w-4 h-4" /> <span>Tạo Công việc</span>
          </button>
        </div>
      </div>

      <div className="bg-white/95 rounded-2xl border border-blue-100/80 p-3 shadow-sm flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Tìm công việc, dự án theo tên..." className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-1.5 text-xs" />
        </div>
        <select value={filterProj} onChange={(e) => setFilterProj(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả dự án</option>
          {projects.map((p) => <option key={p.ma_du_an} value={p.ma_du_an}>{p.ten_du_an}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả trạng thái</option>
          <option value="MOI_TAO">Mới tạo</option>
          <option value="DA_GIAO">Đã giao</option>
          <option value="DANG_THUC_HIEN">Đang thực hiện</option>
          <option value="CHO_KIEM_DUYET">Chờ kiểm duyệt</option>
          <option value="HOAN_THANH">Hoàn thành</option>
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium">
          <option value="ALL">Tất cả loại công việc</option>
          {allTypes.map((t) => <option key={t.ma_loai} value={t.ma_loai}>{t.ten_loai}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-white/90 p-1 border border-blue-100 shadow-sm gap-1">
          <button type="button" onClick={() => setTab('wbs')} className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold ${tab === 'wbs' ? 'bg-[#1D7AFC] text-white shadow-sm' : 'text-slate-600'}`}>
            <ListTree className="w-4 h-4" /> <span>Bảng Cấu trúc WBS</span>
          </button>
          <button type="button" onClick={() => setTab('gantt')} className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold ${tab === 'gantt' ? 'bg-[#1D7AFC] text-white shadow-sm' : 'text-slate-600'}`}>
            <CalendarDays className="w-4 h-4" /> <span>Biểu đồ Gantt Chart</span>
          </button>
        </div>

        {tab === 'gantt' && (
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-white border border-blue-100 p-1 text-xs font-semibold shadow-sm">
              {[{ id: 'week', label: 'Tuần' }, { id: 'month', label: 'Tháng' }, { id: 'quarter', label: 'Quý' }].map((sc) => (
                <button key={sc.id} type="button" onClick={() => setGanttScale(sc.id as 'week' | 'month' | 'quarter')} className={`px-3 py-1 rounded-lg ${ganttScale === sc.id ? 'bg-[#1D7AFC] text-white' : 'text-slate-600'}`}>
                  {sc.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setZoomFactor((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))} className="p-2 rounded-xl bg-white border border-blue-100 text-slate-600"><ZoomOut className="w-4 h-4" /></button>
            <button type="button" onClick={() => setZoomFactor((z) => Math.min(2, Number((z + 0.2).toFixed(1))))} className="p-2 rounded-xl bg-white border border-blue-100 text-slate-600"><ZoomIn className="w-4 h-4" /></button>
          </div>
        )}
      </div>

      {tab === 'wbs' ? (
        <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-4 py-3.5 w-12">#</th>
                <th className="px-4 py-3.5">Công việc (Cấu trúc WBS)</th>
                <th className="px-3 py-3.5">Cấp độ</th>
                <th className="px-3 py-3.5">Ưu tiên</th>
                <th className="px-3 py-3.5">Thời hạn (Start → Deadline)</th>
                <th className="px-3 py-3.5">Trạng thái</th>
                <th className="px-3 py-3.5 text-right">Tiến độ</th>
                <th className="px-4 py-3.5 text-right">Thảo luận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orderedTasks.map((t, idx) => (
                <tr key={t.ma_cong_viec} className="hover:bg-blue-50/30">
                  <td className="px-4 py-3 text-slate-400 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <div className={`font-semibold text-[#0F172A] flex items-center gap-2 ${t.ma_cong_viec_cha ? 'pl-6 border-l-2 border-blue-300' : ''}`}>
                      {t.cap_do === 'MILESTONE' && <Flag className="w-3.5 h-3.5 text-sky-600" />}
                      <span>{t.ten_cong_viec}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {t.ma_cong_viec} • {t.du_an?.ten_du_an ?? 'Độc lập'} • {t.duration_ngay} ngày ({t.gio_du_kien_kh}h KH)
                    </div>
                  </td>
                  <td className="px-3 py-3"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">{t.cap_do}</span></td>
                  <td className="px-3 py-3"><PriorityBadge priority={t.muc_do_uu_tien} /></td>
                  <td className="px-3 py-3 text-slate-600 whitespace-nowrap">{t.ngay_bat_dau_kh.slice(0, 10)} → {t.deadline.slice(0, 10)}</td>
                  <td className="px-3 py-3"><TaskStatusBadge status={t.trang_thai} /></td>
                  <td className="px-3 py-3 text-right font-bold text-[#1D7AFC]">{t.phan_tram_hoan_thanh}%</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => setCommentTask(t)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 font-semibold">
                      <MessageSquare className="w-3.5 h-3.5" /> Thảo luận
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <PlanningGantt tasks={orderedTasks} ganttScale={ganttScale} zoomFactor={zoomFactor} todayIso={todayIso} onSelectTask={setCommentTask} />
      )}

      <div className="bg-white/90 rounded-2xl border border-blue-100/80 px-5 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#E0ECFF] text-[#1D7AFC] flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
          <div><strong>Kiểm tra phụ thuộc tự động (DFS): </strong><span className="text-slate-500">Hệ thống tự động chặn liên kết gây vòng lặp.</span></div>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> <span>Đồng bộ Realtime</span>
        </div>
      </div>

      <CreateTaskModal open={showTaskModal} onClose={() => setShowTaskModal(false)} onSubmit={(e) => void handleCreateTask(e)} projects={projects} tasks={tasks} allTypes={allTypes} maDuAn={maDuAn} setMaDuAn={setMaDuAn} capDo={capDo} setCapDo={setCapDo} maCha={maCha} setMaCha={setMaCha} maLoai={maLoai} setMaLoai={setMaLoai} tenCongViec={tenCongViec} setTenCongViec={setTenCongViec} durationNgay={durationNgay} ngayBatDau={ngayBatDau} onStartOrDurationChange={handleStartOrDurationChange} deadline={deadline} setDeadline={setDeadline} gioDuKien={gioDuKien} setGioDuKien={setGioDuKien} uuTien={uuTien} setUuTien={setUuTien} moTaTask={moTaTask} setMoTaTask={setMoTaTask} />
      <CreateProjectModal open={showProjModal} onClose={() => setShowProjModal(false)} onSubmit={(e) => void handleCreateProject(e)} tenDuAn={tenDuAn} setTenDuAn={setTenDuAn} projStart={projStart} setProjStart={setProjStart} projEnd={projEnd} setProjEnd={setProjEnd} moTaDuAn={moTaDuAn} setMoTaDuAn={setMoTaDuAn} />
      <CreateDepModal open={showDepModal} onClose={() => setShowDepModal(false)} onSubmit={(e) => void handleCreateDep(e)} tasks={tasks} predId={predId} setPredId={setPredId} succId={succId} setSuccId={setSuccId} loaiQuanHe={loaiQuanHe} setLoaiQuanHe={setLoaiQuanHe} />
      {commentTask && <TaskCommentsModal task={commentTask} onClose={() => setCommentTask(null)} />}
    </div>
  );
}
