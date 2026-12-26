import React from 'react';
import { AlertCircle, Check, CheckCircle2, Paperclip, Send, ShieldCheck, UploadCloud, X } from 'lucide-react';
import { PriorityBadge } from '../../../components/StatusBadge';
import type { TaskItem } from '../../../types/qlcv';

interface ProgressModalProps {
  task: TaskItem | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  pct: number;
  setPct: (v: number) => void;
  hours: number;
  setHours: (v: number) => void;
  note: string;
  setNote: (v: string) => void;
  proofUrl: string;
  uploadingProof: boolean;
  onUploadProof: (e: React.ChangeEvent<HTMLInputElement>) => void;
  submitReview: boolean;
  setSubmitReview: (v: boolean) => void;
}

export function ProgressUpdateModal(p: ProgressModalProps) {
  if (!p.task) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={p.onSubmit} className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Cập nhật Tiến độ & Nộp kết quả</span>
          </div>
          <button type="button" onClick={p.onClose}><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div className="text-slate-500">Công việc: <strong className="text-[#0F172A]">{p.task.ten_cong_viec}</strong></div>
              <div className="text-slate-400 mt-0.5">Dự án: {p.task.du_an?.ten_du_an ?? 'Độc lập'}</div>
            </div>
            <PriorityBadge priority={p.task.muc_do_uu_tien} />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center font-bold">
              <span className="text-slate-700">Tiến độ hiện tại:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1D7AFC] text-white">{p.pct}%</span>
            </div>
            <input type="range" min={0} max={100} value={p.pct} onChange={(e) => p.setPct(Number(e.target.value))} className="w-full accent-[#1D7AFC] cursor-pointer" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Giờ thực tế *</label>
              <div className="relative">
                <input type="number" min={0} step={0.5} value={p.hours} onChange={(e) => p.setHours(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold" />
                <span className="absolute right-3 top-2 text-slate-400">giờ</span>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Kết quả thực hiện *</label>
              <input required minLength={3} value={p.note} onChange={(e) => p.setNote(e.target.value)} placeholder="Mô tả kết quả đã hoàn thành..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            </div>
          </div>

          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-4 cursor-pointer hover:bg-blue-50">
            <UploadCloud className="w-6 h-6 text-[#1D7AFC] mb-1" />
            <span className="font-bold text-[#1D4ED8]">
              {p.uploadingProof ? 'Đang tải tệp...' : p.proofUrl ? `Đã đính kèm: ${p.proofUrl}` : 'Kéo thả file hoặc chọn file minh chứng'}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">Hỗ trợ: JPG, PNG, PDF, DOC, DOCX (≤ 10MB)</span>
            <input type="file" className="hidden" onChange={p.onUploadProof} />
          </label>

          <label className="flex items-center gap-2 font-bold text-[#0F172A] cursor-pointer">
            <input type="checkbox" checked={p.submitReview} onChange={(e) => p.setSubmitReview(e.target.checked)} className="w-4 h-4 accent-[#1D7AFC]" />
            <span>Đề nghị nghiệm thu hoàn thành (Chuyển sang Chờ kiểm duyệt)</span>
          </label>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
          <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700">Hủy</button>
          <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white text-xs font-bold shadow-sm">
            <Send className="w-3.5 h-3.5" /> <span>Gửi cập nhật</span>
          </button>
        </div>
      </form>
    </div>
  );
}

interface ReviewModalProps {
  task: TaskItem | null;
  onClose: () => void;
  reviewNote: string;
  setReviewNote: (v: string) => void;
  onReview: (ketQua: 'DAT' | 'CHUA_DAT') => void;
}

export function ReviewTaskModal({ task, onClose, reviewNote, setReviewNote, onReview }: ReviewModalProps) {
  if (!task) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldCheck className="w-4 h-4" /> <span>Nghiệm thu Công việc</span>
          </div>
          <button type="button" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4 text-xs">
          <div>
            <div className="text-slate-500">Công việc: <strong className="text-[#0F172A]">{task.ten_cong_viec}</strong></div>
            <div className="mt-2">
              <div className="flex justify-between font-bold mb-1">
                <span className="text-slate-500">Tiến độ:</span>
                <span className="text-[#16A34A]">{task.phan_tram_hoan_thanh}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#16A34A] rounded-full" style={{ width: `${task.phan_tram_hoan_thanh}%` }} />
              </div>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nhận xét duyệt:</label>
            <textarea rows={3} value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button type="button" onClick={onClose} className="py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold">Hủy</button>
            <button type="button" onClick={() => onReview('DAT')} className="py-2 rounded-xl bg-[#16A34A] text-white font-bold inline-flex items-center justify-center gap-1"><Check className="w-3.5 h-3.5" /> Duyệt (Đạt)</button>
            <button type="button" onClick={() => onReview('CHUA_DAT')} className="py-2 rounded-xl bg-[#EF4444] text-white font-bold inline-flex items-center justify-center gap-1"><X className="w-3.5 h-3.5" /> Làm lại</button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ReportIssueModalProps {
  task: TaskItem | null;
  onClose: () => void;
  issueReason: string;
  setIssueReason: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ReportIssueModal({ task, onClose, issueReason, setIssueReason, onSubmit }: ReportIssueModalProps) {
  if (!task) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertCircle className="w-4 h-4" /> <span>Báo cáo Vướng mắc</span>
          </div>
          <button type="button" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3 text-xs">
          <div className="font-bold text-[#0F172A]">{task.ten_cong_viec}</div>
          <textarea required minLength={5} rows={3} value={issueReason} onChange={(e) => setIssueReason(e.target.value)} placeholder="Mô tả khó khăn, thiếu tài nguyên hoặc vướng lịch để Quản lý điều phối..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Hủy</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#DC2626] text-white font-bold inline-flex items-center gap-1"><Paperclip className="w-3.5 h-3.5" /> Gửi báo cáo</button>
          </div>
        </div>
      </form>
    </div>
  );
}
