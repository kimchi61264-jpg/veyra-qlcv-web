import React from 'react';
import { Check, Paperclip, Plus, ShieldCheck, X } from 'lucide-react';
import { PriorityBadge, RequestStatusBadge } from '../../../components/StatusBadge';
import type { MucDoUuTien, PhanLoaiCongViec, ProjectItem, RequestItem, WorkGroupItem } from '../../../types/qlcv';

interface CreateRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  tieuDe: string;
  setTieuDe: (v: string) => void;
  nguonYeuCau: string;
  setNguonYeuCau: (v: string) => void;
  maLoai: string;
  setMaLoai: (v: string) => void;
  allTypes: WorkGroupItem['loai_cong_viecs'];
  phanLoai: PhanLoaiCongViec;
  setPhanLoai: (v: PhanLoaiCongViec) => void;
  uuTien: MucDoUuTien;
  setUuTien: (v: MucDoUuTien) => void;
  noiDung: string;
  setNoiDung: (v: string) => void;
  uploading: boolean;
  taiLieuUrl: string;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function CreateRequestModal(p: CreateRequestModalProps) {
  if (!p.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={p.onSubmit} className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-base"><Plus className="w-5 h-5" /> <span>Tạo Phiếu Yêu cầu mới</span></div>
          <button type="button" onClick={p.onClose}><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề yêu cầu *</label>
            <input required minLength={3} value={p.tieuDe} onChange={(e) => p.setTieuDe(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" placeholder="VD: Thiết kế báo cáo doanh thu Q4" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nguồn yêu cầu</label>
            <select value={p.nguonYeuCau} onChange={(e) => p.setNguonYeuCau(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="PHONG_BAN">Phòng ban nội bộ</option>
              <option value="CAP_TREN">Chỉ đạo cấp trên</option>
              <option value="KHACH_HANG">Khách hàng</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Loại công việc</label>
            <select value={p.maLoai} onChange={(e) => p.setMaLoai(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              {p.allTypes.map((t) => <option key={t.ma_loai} value={t.ma_loai}>{t.ten_loai}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phân loại</label>
            <select value={p.phanLoai} onChange={(e) => p.setPhanLoai(e.target.value as PhanLoaiCongViec)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="THUONG_XUYEN">Thường xuyên</option>
              <option value="DOT_XUAT">Đột xuất</option>
              <option value="DU_AN">Nhiệm vụ Dự án</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mức độ ưu tiên</label>
            <select value={p.uuTien} onChange={(e) => p.setUuTien(e.target.value as MucDoUuTien)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
              <option value="THAP">Thấp</option>
              <option value="TRUNG_BINH">Trung bình</option>
              <option value="CAO">Cao</option>
              <option value="KHAN_CAP">Khẩn cấp</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nội dung chi tiết *</label>
            <textarea required minLength={5} rows={3} value={p.noiDung} onChange={(e) => p.setNoiDung(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
          </div>
          <div className="md:col-span-2 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-blue-400 bg-blue-50/40 text-xs font-semibold text-blue-800 cursor-pointer">
              <Paperclip className="w-4 h-4" />
              <span>{p.uploading ? 'Đang tải...' : 'Đính kèm tài liệu'}</span>
              <input type="file" className="hidden" onChange={p.onUpload} />
            </label>
            {p.taiLieuUrl && <span className="text-xs text-green-700 font-semibold">{p.taiLieuUrl}</span>}
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
          <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">Hủy</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white text-xs font-semibold shadow-sm">Gửi Yêu cầu</button>
        </div>
      </form>
    </div>
  );
}

interface IntakeModalProps {
  target: RequestItem | null;
  onClose: () => void;
  projects: ProjectItem[];
  createTaskNow: boolean;
  setCreateTaskNow: (v: boolean) => void;
  selectedProjectId: string;
  setSelectedProjectId: (v: string) => void;
  durationNgay: number;
  setDurationNgay: (v: number) => void;
  intakeNote: string;
  setIntakeNote: (v: string) => void;
  onIntake: (status: 'DA_TIEP_NHAN' | 'TU_CHOI') => void;
}

export function IntakeRequestModal(p: IntakeModalProps) {
  if (!p.target) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-bold text-base"><ShieldCheck className="w-5 h-5" /> <span>Thẩm định yêu cầu</span></div>
          <button type="button" onClick={p.onClose} className="p-1 rounded-lg hover:bg-white/15"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div><span className="text-slate-500">Mã phiếu: </span><strong className="text-[#1D7AFC]">{p.target.ma_yeu_cau}</strong></div>
              <div><span className="text-slate-500">Tiêu đề: </span><strong className="text-[#0F172A]">{p.target.tieu_de}</strong></div>
              <div className="flex items-center gap-2"><span className="text-slate-500">Mức ưu tiên: </span><PriorityBadge priority={p.target.muc_do_uu_tien} /></div>
              <div><span className="text-slate-500">Người yêu cầu: </span><strong>{p.target.nguoi_tao?.ho_ten ?? p.target.ma_nguoi_tao}</strong></div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
              <div className="font-bold text-slate-700 mb-1">Nội dung yêu cầu</div>
              <p className="text-slate-600">{p.target.noi_dung}</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-bold text-[#0F172A] cursor-pointer">
              <input type="checkbox" checked={p.createTaskNow} onChange={(e) => p.setCreateTaskNow(e.target.checked)} className="w-4 h-4 accent-[#1D7AFC]" />
              <span>Tự động tạo Công việc chính thức ngay</span>
            </label>
            {p.createTaskNow && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Dự án:</label>
                  <select value={p.selectedProjectId} onChange={(e) => p.setSelectedProjectId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 font-medium">
                    {p.projects.map((pr) => <option key={pr.ma_du_an} value={pr.ma_du_an}>{pr.ten_du_an}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Thời lượng dự kiến (ngày):</label>
                  <input type="number" min={1} max={60} value={p.durationNgay} onChange={(e) => p.setDurationNgay(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3 py-2 font-medium" />
                </div>
              </div>
            )}
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Phản hồi thẩm định / Lý do từ chối:</label>
              <textarea rows={2} value={p.intakeNote} onChange={(e) => p.setIntakeNote(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button type="button" onClick={() => p.onIntake('TU_CHOI')} className="py-2.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-700 font-bold inline-flex items-center justify-center gap-1.5"><X className="w-4 h-4" /> Từ chối</button>
            <button type="button" onClick={() => p.onIntake('DA_TIEP_NHAN')} className="py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"><Check className="w-4 h-4" /> Duyệt tiếp nhận</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RequestDetailModal({ target, onClose }: { target: RequestItem | null; onClose: () => void }) {
  if (!target) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <span className="font-bold text-sm">Chi tiết phiếu {target.ma_yeu_cau}</span>
          <button type="button" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <PriorityBadge priority={target.muc_do_uu_tien} />
            <RequestStatusBadge status={target.trang_thai} />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">{target.tieu_de}</h3>
          <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">{target.noi_dung}</p>
          {target.phan_hoi_tham_dinh && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-900">
              <strong>Phản hồi thẩm định: </strong>{target.phan_hoi_tham_dinh}
            </div>
          )}
          <div className="flex justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Đóng</button>
          </div>
        </div>
      </div>
    </div>
  );
}
