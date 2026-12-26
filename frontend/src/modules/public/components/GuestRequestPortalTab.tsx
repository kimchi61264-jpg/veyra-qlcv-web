import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Handshake,
  LayoutGrid,
  Mail,
  MessageSquare,
  Paperclip,
  PenLine,
  Phone,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  UploadCloud,
  User,
  Zap
} from 'lucide-react';
import { PriorityBadge, RequestStatusBadge, TaskStatusBadge } from '../../../components/StatusBadge';
import type { MucDoUuTien } from '../../../types/qlcv';
import type { PublicTrackingResult } from '../public.api';

interface WorkTypeOption {
  ma_loai: string;
  ten_loai: string;
}

interface TimelineStep {
  key: string;
  label: string;
}

interface GuestRequestPortalTabProps {
  allTypes: WorkTypeOption[];
  tenKhachHang: string;
  setTenKhachHang: (v: string) => void;
  emailKhachHang: string;
  setEmailKhachHang: (v: string) => void;
  sdtKhachHang: string;
  setSdtKhachHang: (v: string) => void;
  maLoai: string;
  setMaLoai: (v: string) => void;
  uuTien: MucDoUuTien;
  setUuTien: (v: MucDoUuTien) => void;
  deadlineMongMuon: string;
  setDeadlineMongMuon: (v: string) => void;
  tieuDe: string;
  setTieuDe: (v: string) => void;
  noiDung: string;
  setNoiDung: (v: string) => void;
  taiLieuUrl: string;
  setTaiLieuUrl: (v: string) => void;
  uploading: boolean;
  submitting: boolean;
  receiptCode: string | null;
  handleUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  searchCode: string;
  setSearchCode: (v: string) => void;
  searching: boolean;
  recentCodes: string[];
  trackingResult: PublicTrackingResult | null;
  avgTaskPct: number;
  timelineSteps: TimelineStep[];
  handleTrack: (code?: string) => Promise<void>;
}

const PRIORITY_OPTIONS: Array<{ value: MucDoUuTien; label: string; dot: string }> = [
  { value: 'THAP', label: 'Thấp', dot: 'bg-emerald-500' },
  { value: 'TRUNG_BINH', label: 'Trung bình', dot: 'bg-blue-500' },
  { value: 'CAO', label: 'Cao', dot: 'bg-amber-500' },
  { value: 'KHAN_CAP', label: 'Khẩn cấp', dot: 'bg-red-500' }
];

export function GuestRequestPortalTab({
  allTypes,
  tenKhachHang,
  setTenKhachHang,
  emailKhachHang,
  setEmailKhachHang,
  sdtKhachHang,
  setSdtKhachHang,
  maLoai,
  setMaLoai,
  uuTien,
  setUuTien,
  deadlineMongMuon,
  setDeadlineMongMuon,
  tieuDe,
  setTieuDe,
  noiDung,
  setNoiDung,
  taiLieuUrl,
  setTaiLieuUrl,
  uploading,
  submitting,
  receiptCode,
  handleUpload,
  handleSubmit,
  searchCode,
  setSearchCode,
  searching,
  recentCodes,
  trackingResult,
  avgTaskPct,
  timelineSteps,
  handleTrack
}: GuestRequestPortalTabProps) {
  const currentStepIdx = trackingResult
    ? timelineSteps.findIndex((x) => x.key === trackingResult.trang_thai)
    : -1;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (avgTaskPct / 100) * circumference;

  return (
    <div className="bg-gradient-to-b from-[#F4F8FF] via-[#F8FAFC] to-[#EEF4FF]">
      {/* Full-bleed Hero Header */}
      <section className="relative overflow-hidden bg-[#E6F1FF] min-h-[340px] sm:min-h-[400px] lg:min-h-[460px] flex items-center border-b border-blue-100">
        <img
          src="/veyra-hero-banner.jpg"
          alt="VEYRA Gửi yêu cầu và tra cứu"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[80%_top] sm:object-top"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F9FF]/88 via-[#EBF4FF]/65 to-transparent md:bg-gradient-to-r md:from-[#F2F8FF]/90 md:via-[#ECF4FF]/45 md:to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0C2B64] tracking-tight">
              Gửi Yêu cầu &amp; Tra cứu Tiến độ
            </h1>
            <div className="border-l-4 border-[#0C2B64] pl-3.5 space-y-0.5">
              <div className="text-sm sm:text-base font-extrabold text-[#0C2B64]">
                Nhanh chóng – Minh bạch – Hiệu quả
              </div>
              <p className="text-xs sm:text-sm text-[#0C2B64]/80 font-semibold">
                Gửi yêu cầu dễ dàng, tra cứu tiến độ mọi lúc, mọi nơi với VEYRA
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { icon: Clock, label: 'Tiếp nhận 24/7', color: 'text-[#1D7AFC]' },
                { icon: ShieldCheck, label: 'Minh bạch', color: 'text-[#0C2B64]' },
                { icon: Zap, label: 'Xử lý nhanh', color: 'text-[#F59E0B]' },
                { icon: Handshake, label: 'Đồng hành', color: 'text-[#1D7AFC]' }
              ].map((pill) => {
                const Icon = pill.icon;
                return (
                  <span
                    key={pill.label}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-blue-100 text-xs font-bold text-[#0C2B64] shadow-sm"
                  >
                    <Icon className={`w-3.5 h-3.5 ${pill.color}`} />
                    {pill.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Gửi Yêu Cầu Mới */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-6 bg-white rounded-2xl border border-blue-100 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden"
        >
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#133F8F] to-[#0A2558] text-white px-5 sm:px-6 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg leading-tight">
                Gửi Yêu Cầu Mới
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5">
                Điền đầy đủ thông tin để gửi yêu cầu đến đơn vị xử lý
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5 text-xs">
            {receiptCode && (
              <div className="rounded-xl bg-[#EEFCF4] border border-[#BCEFD2] p-3.5 text-[#15803D] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Gửi thành công!</strong> Mã phiếu của bạn:{' '}
                  <span className="px-2.5 py-0.5 rounded-lg bg-white border border-emerald-300 font-extrabold">
                    {receiptCode}
                  </span>
                </span>
              </div>
            )}

            {/* Section 1: Thông tin người gửi */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0C2B64] bg-[#EBF3FF] rounded-xl px-3.5 py-2">
                <User className="w-4 h-4 text-[#0C2B64]" />
                <span>Thông tin người gửi</span>
              </div>

              <div>
                <label className="block font-bold text-[#0C2B64] mb-1">
                  Họ tên / Đơn vị <span className="text-red-500">(*)</span>
                </label>
                <input
                  required
                  minLength={2}
                  value={tenKhachHang}
                  onChange={(e) => setTenKhachHang(e.target.value)}
                  placeholder="Nhập họ tên hoặc tên đơn vị"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white px-3.5 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0C2B64] mb-1">
                    Email <span className="text-red-500">(*)</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={emailKhachHang}
                      onChange={(e) => setEmailKhachHang(e.target.value)}
                      placeholder="Nhập email"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-9 pr-3 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-[#0C2B64] mb-1">
                    Số điện thoại <span className="text-red-500">(*)</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      value={sdtKhachHang}
                      onChange={(e) => setSdtKhachHang(e.target.value)}
                      placeholder="Nhập số điện thoại"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-9 pr-3 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Phân loại */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0C2B64] bg-[#EBF3FF] rounded-xl px-3.5 py-2">
                <LayoutGrid className="w-4 h-4 text-[#0C2B64]" />
                <span>Phân loại</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#0C2B64] mb-1">
                    Loại yêu cầu <span className="text-red-500">(*)</span>
                  </label>
                  <select
                    required
                    value={maLoai}
                    onChange={(e) => setMaLoai(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white px-3 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                  >
                    {allTypes.map((t) => (
                      <option key={t.ma_loai} value={t.ma_loai}>
                        {t.ten_loai}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#0C2B64] mb-1">
                    Thời hạn mong muốn
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={deadlineMongMuon}
                      onChange={(e) => setDeadlineMongMuon(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white pl-9 pr-3 py-2 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#0C2B64] mb-1.5">
                  Mức độ ưu tiên <span className="text-red-500">(*)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const active = uuTien === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setUuTien(opt.value)}
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                          active
                            ? 'bg-blue-50 border-[#0C2B64] text-[#0C2B64] shadow-sm'
                            : 'bg-white border-slate-200 text-[#0C2B64]/75 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3: Nội dung */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0C2B64] bg-[#EBF3FF] rounded-xl px-3.5 py-2">
                <PenLine className="w-4 h-4 text-[#0C2B64]" />
                <span>Nội dung</span>
              </div>

              <div>
                <label className="block font-bold text-[#0C2B64] mb-1">
                  Tiêu đề <span className="text-red-500">(*)</span>
                </label>
                <input
                  required
                  minLength={3}
                  value={tieuDe}
                  onChange={(e) => setTieuDe(e.target.value)}
                  placeholder="Nhập tiêu đề yêu cầu"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white px-3.5 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0C2B64] mb-1">
                  Nội dung mô tả chi tiết <span className="text-red-500">(*)</span>
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={3}
                  value={noiDung}
                  onChange={(e) => setNoiDung(e.target.value)}
                  placeholder="Nhập nội dung chi tiết yêu cầu..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white px-3.5 py-2.5 text-[#0C2B64] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#0C2B64]"
                />
                <div className="text-right text-[11px] text-slate-400 mt-0.5">
                  {noiDung.length} / 2000
                </div>
              </div>
            </div>

            {/* Section 4: Đính kèm tệp */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-[#0C2B64]">
                <Paperclip className="w-3.5 h-3.5 text-[#0C2B64]" />
                <span>Đính kèm tệp (tùy chọn)</span>
              </div>
              <label className="block rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/35 hover:bg-blue-50/60 transition-colors p-4 text-center cursor-pointer">
                <UploadCloud className="w-7 h-7 text-[#1D7AFC] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#0C2B64]">
                  {uploading
                    ? 'Đang tải tệp lên...'
                    : taiLieuUrl
                      ? `Đã đính kèm: ${taiLieuUrl.split('/').pop()}`
                      : 'Chọn tệp hoặc kéo thả tệp vào đây'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Hỗ trợ: PDF, DOC, PNG, JPG (tối đa 10MB)
                </div>
                <input type="file" className="hidden" onChange={(e) => void handleUpload(e)} />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-bold inline-flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTieuDe('');
                  setNoiDung('');
                  setTaiLieuUrl('');
                }}
                className="px-5 py-3 rounded-xl border border-[#0C2B64]/25 bg-white hover:bg-blue-50/50 text-[#0C2B64] font-bold inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Đặt lại</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Tra cứu & Theo dõi Tiến độ */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-blue-100 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#133F8F] to-[#0A2558] text-white px-5 sm:px-6 py-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
              <Search className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg leading-tight">
                Tra cứu &amp; Theo dõi Tiến độ
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 mt-0.5">
                Nhập mã phiếu để xem chi tiết hoặc chọn phiếu gần đây
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Search Box */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleTrack();
                  }}
                  placeholder="Nhập mã phiếu yêu cầu (VD: YC-2026-001)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#1D7AFC]"
                />
              </div>
              <button
                type="button"
                disabled={searching}
                onClick={() => void handleTrack()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>{searching ? 'Đang tìm...' : 'Tra cứu'}</span>
              </button>
            </div>

            {/* Recent Tickets */}
            {recentCodes.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0C2B64] bg-[#EBF3FF] rounded-xl px-3.5 py-2">
                  <Clock className="w-3.5 h-3.5 text-[#0C2B64]" />
                  <span>Phiếu gần đây</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentCodes.map((c) => {
                    const isSelected = trackingResult?.ma_yeu_cau === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => void handleTrack(c)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                          isSelected
                            ? 'bg-blue-50 border-[#1D7AFC] text-[#0C2B64] shadow-sm'
                            : 'bg-white border-slate-200 text-[#0C2B64]/80 hover:bg-blue-50 hover:border-blue-200'
                        }`}
                      >
                        <FileText className="w-3 h-3" />
                        <span>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ticket Details Inner Card */}
            {trackingResult ? (
              <div className="rounded-2xl border border-blue-100 overflow-hidden shadow-sm">
                <div className="bg-[#EBF3FF] border-b border-blue-100 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-extrabold text-xs sm:text-sm text-[#0C2B64]">
                    <FileText className="w-4 h-4 text-[#1D7AFC]" />
                    <span>Chi tiết phiếu: {trackingResult.ma_yeu_cau}</span>
                  </div>
                  <RequestStatusBadge status={trackingResult.trang_thai} />
                </div>

                <div className="p-4 sm:p-5 space-y-5 bg-white">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-extrabold text-[#0C2B64]">
                          {trackingResult.ma_yeu_cau}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          | Gửi ngày: {trackingResult.ngay_tao.slice(0, 10)}
                        </span>
                      </div>
                      <h3 className="font-bold text-xs sm:text-sm text-[#0F172A] mt-1">
                        {trackingResult.tieu_de}
                      </h3>
                    </div>
                    <PriorityBadge priority={trackingResult.muc_do_uu_tien} />
                  </div>

                  {/* 4-Step Progress Stepper */}
                  {trackingResult.trang_thai !== 'TU_CHOI' && (
                    <div className="relative pt-1">
                      <div className="grid grid-cols-4 gap-1.5 text-center relative z-10">
                        {timelineSteps.map((st, idx) => {
                          const completed = idx < currentStepIdx || trackingResult.trang_thai === 'HOAN_THANH';
                          const current = idx === currentStepIdx && trackingResult.trang_thai !== 'HOAN_THANH';
                          return (
                            <div key={st.key} className="flex flex-col items-center gap-1.5">
                              <div
                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-extrabold border-2 transition-colors ${
                                  completed
                                    ? 'bg-[#16A34A] border-[#16A34A] text-white'
                                    : current
                                      ? 'bg-[#1D7AFC] border-blue-200 text-white shadow-sm'
                                      : 'bg-slate-100 border-slate-200 text-slate-400'
                                }`}
                              >
                                {completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                              </div>
                              <span
                                className={`text-[10px] sm:text-[11px] font-bold leading-tight ${
                                  completed || current ? 'text-[#0F172A]' : 'text-slate-400'
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SVG Progress Donut + Metadata */}
                  <div className="rounded-2xl bg-[#F4F8FF] border border-blue-100 p-4 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
                        <circle
                          cx="44"
                          cy="44"
                          r={radius}
                          fill="none"
                          stroke="#DBEAFE"
                          strokeWidth="8"
                        />
                        <circle
                          cx="44"
                          cy="44"
                          r={radius}
                          fill="none"
                          stroke="#1D7AFC"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-base font-extrabold text-[#0C2B64] leading-none">
                          {avgTaskPct}%
                        </span>
                        <span className="text-[9px] font-semibold text-slate-500 mt-0.5">
                          Tiến độ xử lý
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2 border-b border-blue-100/70 pb-1">
                        <span className="text-slate-500">Loại yêu cầu:</span>
                        <span className="font-bold text-[#0F172A] text-right">
                          {trackingResult.loai_cong_viec?.ten_loai ?? 'Yêu cầu chung'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-blue-100/70 pb-1">
                        <span className="text-slate-500">Người gửi:</span>
                        <span className="font-bold text-[#0F172A] text-right">
                          {trackingResult.ten_khach_hang ?? 'Khách hàng'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Đầu việc triển khai:</span>
                        <span className="font-bold text-[#1D7AFC]">
                          {trackingResult.cong_viecs.length} công việc
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Phản hồi từ Quản lý */}
                  {trackingResult.phan_hoi_tham_dinh && (
                    <div className="rounded-xl bg-[#FFF9EB] border border-amber-200/80 p-3.5 text-xs space-y-1.5">
                      <div className="font-extrabold text-[#0C2B64] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-[#0C2B64]" />
                        <span>Phản hồi từ Quản lý</span>
                      </div>
                      <p className="text-[#0C2B64]/80 italic leading-relaxed">
                        &ldquo;{trackingResult.phan_hoi_tham_dinh}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Related Tasks */}
                  {trackingResult.cong_viecs.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-700">Tiến độ từng đầu việc</div>
                      {trackingResult.cong_viecs.map((cv) => (
                        <div
                          key={cv.ma_cong_viec}
                          className="rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#0F172A] truncate">
                              {cv.ten_cong_viec}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Hạn: {cv.deadline.slice(0, 10)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <TaskStatusBadge status={cv.trang_thai} />
                            <span className="font-extrabold text-[#1D7AFC]">
                              {cv.phan_tram_hoan_thanh}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400 space-y-2">
                <FileText className="w-9 h-9 mx-auto text-slate-300" />
                <p>Nhập mã phiếu yêu cầu để xem tiến trình xử lý theo thời gian thực.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
