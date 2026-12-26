import React from 'react';
import { AlertCircle, FolderPlus, GitBranch, Plus, X } from 'lucide-react';
import type { CapDoCongViec, MucDoUuTien, ProjectItem, TaskItem, WorkGroupItem } from '../../../types/qlcv';

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  projects: ProjectItem[];
  tasks: TaskItem[];
  allTypes: WorkGroupItem['loai_cong_viecs'];
  maDuAn: string;
  setMaDuAn: (v: string) => void;
  capDo: CapDoCongViec;
  setCapDo: (v: CapDoCongViec) => void;
  maCha: string;
  setMaCha: (v: string) => void;
  maLoai: string;
  setMaLoai: (v: string) => void;
  tenCongViec: string;
  setTenCongViec: (v: string) => void;
  durationNgay: number;
  ngayBatDau: string;
  onStartOrDurationChange: (start: string, days: number) => void;
  deadline: string;
  setDeadline: (v: string) => void;
  gioDuKien: number;
  setGioDuKien: (v: number) => void;
  uuTien: MucDoUuTien;
  setUuTien: (v: MucDoUuTien) => void;
  moTaTask: string;
  setMoTaTask: (v: string) => void;
}

export function CreateTaskModal(p: CreateTaskModalProps) {
  if (!p.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form
        onSubmit={p.onSubmit}
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-blue-100 overflow-hidden"
      >
        <div className="px-6 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-base">
            <Plus className="w-5 h-5" />
            <span>Tạo Công việc WBS</span>
          </div>
          <button type="button" onClick={p.onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Dự án</label>
            <select value={p.maDuAn} onChange={(e) => p.setMaDuAn(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              {p.projects.map((pr) => <option key={pr.ma_du_an} value={pr.ma_du_an}>{pr.ten_du_an}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Cấp độ WBS</label>
            <select value={p.capDo} onChange={(e) => p.setCapDo(e.target.value as CapDoCongViec)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="TASK">Task chính</option>
              <option value="SUBTASK">Subtask</option>
              <option value="MILESTONE">Milestone</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Công việc cha (nếu Subtask)</label>
            <select value={p.maCha} onChange={(e) => p.setMaCha(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="">-- Không (Task độc lập) --</option>
              {p.tasks.filter((t) => !t.ma_cong_viec_cha).map((t) => (
                <option key={t.ma_cong_viec} value={t.ma_cong_viec}>{t.ten_cong_viec}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Loại công việc</label>
            <select value={p.maLoai} onChange={(e) => p.setMaLoai(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              {p.allTypes.map((t) => <option key={t.ma_loai} value={t.ma_loai}>{t.ten_loai}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tên công việc *</label>
            <input required minLength={3} value={p.tenCongViec} onChange={(e) => p.setTenCongViec(e.target.value)} placeholder="Nhập tên công việc..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Thời gian (ngày làm việc) *</label>
            <input type="number" min={1} max={365} value={p.durationNgay} onChange={(e) => p.onStartOrDurationChange(p.ngayBatDau, Math.max(1, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Ngày bắt đầu *</label>
            <input type="date" required value={p.ngayBatDau} onChange={(e) => p.onStartOrDurationChange(e.target.value, p.durationNgay)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Deadline *</label>
            <input type="date" required value={p.deadline} onChange={(e) => p.setDeadline(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Giờ dự kiến (giờ)</label>
            <input type="number" min={0} max={2000} value={p.gioDuKien} onChange={(e) => p.setGioDuKien(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold" />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Mức độ ưu tiên</label>
            <select value={p.uuTien} onChange={(e) => p.setUuTien(e.target.value as MucDoUuTien)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="THAP">Thấp</option>
              <option value="TRUNG_BINH">Trung bình</option>
              <option value="CAO">Cao</option>
              <option value="KHAN_CAP">Khẩn cấp</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Mô tả chi tiết</label>
            <textarea rows={2} value={p.moTaTask} onChange={(e) => p.setMoTaTask(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
          <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">Hủy</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white text-xs font-semibold shadow-sm">Lưu công việc</button>
        </div>
      </form>
    </div>
  );
}

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  tenDuAn: string;
  setTenDuAn: (v: string) => void;
  projStart: string;
  setProjStart: (v: string) => void;
  projEnd: string;
  setProjEnd: (v: string) => void;
  moTaDuAn: string;
  setMoTaDuAn: (v: string) => void;
}

export function CreateProjectModal(p: CreateProjectModalProps) {
  if (!p.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={p.onSubmit} className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <FolderPlus className="w-4 h-4" />
            <span>Tạo Dự án mới</span>
          </div>
          <button type="button" onClick={p.onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tên dự án *</label>
            <input required minLength={3} value={p.tenDuAn} onChange={(e) => p.setTenDuAn(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ngày bắt đầu *</label>
              <input type="date" required value={p.projStart} onChange={(e) => p.setProjStart(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ngày kết thúc *</label>
              <input type="date" required value={p.projEnd} onChange={(e) => p.setProjEnd(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Mô tả dự án</label>
            <textarea rows={2} value={p.moTaDuAn} onChange={(e) => p.setMoTaDuAn(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold">Hủy</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white font-semibold">Lưu Dự án</button>
          </div>
        </div>
      </form>
    </div>
  );
}

interface CreateDepModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  tasks: TaskItem[];
  predId: string;
  setPredId: (v: string) => void;
  succId: string;
  setSuccId: (v: string) => void;
  loaiQuanHe: 'FS' | 'SS' | 'FF';
  setLoaiQuanHe: (v: 'FS' | 'SS' | 'FF') => void;
}

export function CreateDepModal(p: CreateDepModalProps) {
  if (!p.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={p.onSubmit} className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <GitBranch className="w-4 h-4" />
            <span>Thiết lập Phụ thuộc Công việc (DFS)</span>
          </div>
          <button type="button" onClick={p.onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3.5 text-xs">
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-blue-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#1D7AFC]" />
            <span>Hệ thống dùng thuật toán <strong>DFS</strong> để tự động chặn nếu liên kết tạo thành vòng lặp.</span>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Việc làm trước *</label>
            <select required value={p.predId} onChange={(e) => p.setPredId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="">-- Chọn công việc trước --</option>
              {p.tasks.map((t) => <option key={t.ma_cong_viec} value={t.ma_cong_viec}>{t.ma_cong_viec} — {t.ten_cong_viec}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Việc làm sau *</label>
            <select required value={p.succId} onChange={(e) => p.setSuccId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="">-- Chọn công việc sau --</option>
              {p.tasks.map((t) => <option key={t.ma_cong_viec} value={t.ma_cong_viec}>{t.ma_cong_viec} — {t.ten_cong_viec}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Loại quan hệ</label>
            <select value={p.loaiQuanHe} onChange={(e) => p.setLoaiQuanHe(e.target.value as 'FS' | 'SS' | 'FF')} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium">
              <option value="FS">Finish-to-Start (FS — Xong trước mới làm sau)</option>
              <option value="SS">Start-to-Start (SS — Bắt đầu cùng lúc)</option>
              <option value="FF">Finish-to-Finish (FF — Kết thúc cùng lúc)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold">Hủy</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white font-semibold">Kiểm tra DFS & Lưu</button>
          </div>
        </div>
      </form>
    </div>
  );
}
