import {
  BookOpen,
  ChevronRight,
  Clock,
  Database,
  FileText,
  Handshake,
  Headphones,
  Search,
  Send,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useState } from 'react';

interface GuestHomeTabProps {
  onGoSubmit: () => void;
  onGoGuide: () => void;
  onQuickTrack: (code: string) => void;
}

function StepIllustration({ step }: { step: number }) {
  if (step === 1) {
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" aria-hidden="true">
        <rect x="20" y="10" width="80" height="52" rx="6" fill="#E0EEFF" stroke="#1D7AFC" strokeWidth="2.5" />
        <rect x="26" y="16" width="68" height="40" rx="3" fill="#FFFFFF" />
        <rect x="33" y="24" width="38" height="4" rx="2" fill="#93C5FD" />
        <rect x="33" y="33" width="48" height="4" rx="2" fill="#BFDBFE" />
        <rect x="33" y="42" width="28" height="4" rx="2" fill="#BFDBFE" />
        <path d="M10 64h100l-5 8H15l-5-8z" fill="#64748B" />
        <path d="M76 38l16 8-6 3 5 9-4 2-5-9-6 3V38z" fill="#0C2B64" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" aria-hidden="true">
        <rect x="32" y="12" width="52" height="62" rx="6" fill="#FFFFFF" stroke="#0C2B64" strokeWidth="2.5" />
        <rect x="46" y="7" width="24" height="9" rx="3" fill="#3B82F6" />
        <path d="M41 28l4 4 7-7" fill="none" stroke="#1D7AFC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="57" y="26" width="18" height="4" rx="2" fill="#93C5FD" />
        <path d="M41 42l4 4 7-7" fill="none" stroke="#1D7AFC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="57" y="40" width="18" height="4" rx="2" fill="#93C5FD" />
        <path d="M41 56l4 4 7-7" fill="none" stroke="#1D7AFC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="57" y="54" width="14" height="4" rx="2" fill="#BFDBFE" />
        <circle cx="84" cy="60" r="13" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M78 60l4 4 8-8" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (step === 3) {
    return (
      <svg viewBox="0 0 120 84" className="w-24 h-16" aria-hidden="true">
        <g transform="translate(46,44)">
          <circle cx="0" cy="0" r="20" fill="#1D7AFC" />
          <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="-4"
              y="-25"
              width="8"
              height="8"
              rx="2"
              fill="#1D7AFC"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
        <g transform="translate(80,34)">
          <circle cx="0" cy="0" r="13" fill="#F97316" />
          <circle cx="0" cy="0" r="5" fill="#FFFFFF" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <rect
              key={deg}
              x="-3"
              y="-17"
              width="6"
              height="6"
              rx="1.5"
              fill="#F97316"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 84" className="w-24 h-16" aria-hidden="true">
      <path d="M16 32l18-10 14 14-14 18-18-10V32z" fill="#1D7AFC" />
      <path d="M104 32L86 22 72 36l14 18 18-10V32z" fill="#0C2B64" />
      <path
        d="M36 38c6-7 15-10 24-6l16 8c4 2 5 7 2 10-3 3-8 3-11 0l-9-5-8 10 10 6c3 2 3 6 0 8-3 2-7 2-10 0L34 56c-5-4-4-12 2-18z"
        fill="#FDBA74"
        stroke="#EA580C"
        strokeWidth="1.5"
      />
      <path
        d="M84 38l-14-7c-5-2-11-1-15 3l-8 8c-2 2-2 6 1 8 3 2 7 1 9-1l6-6 14 8c4 2 9 1 11-3 2-4 0-8-4-10z"
        fill="#FED7AA"
        stroke="#C2410C"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function GuestHomeTab({ onGoSubmit, onGoGuide, onQuickTrack }: GuestHomeTabProps) {
  const [heroCode, setHeroCode] = useState('');

  const steps = [
    { num: 1, step: 'Bước 1', title: 'Gửi yêu cầu' },
    { num: 2, step: 'Bước 2', title: 'Tiếp nhận & Thẩm định' },
    { num: 3, step: 'Bước 3', title: 'Triển khai thực hiện' },
    { num: 4, step: 'Bước 4', title: 'Nghiệm thu & Bàn giao' }
  ];

  const pillars = [
    {
      icon: FileText,
      title: 'Minh bạch tiến độ',
      desc: 'Theo dõi trạng thái yêu cầu mọi lúc, mọi nơi.',
      ringCls: 'bg-blue-100/80 text-[#1D7AFC] ring-blue-50',
      borderCls: 'border-blue-100/90',
      waveFill: '#DBEAFE'
    },
    {
      icon: ShieldCheck,
      title: 'Đúng cam kết SLA',
      desc: 'Đảm bảo xử lý đúng thời hạn đã cam kết.',
      ringCls: 'bg-emerald-100/80 text-[#16A34A] ring-emerald-50',
      borderCls: 'border-emerald-100/90',
      waveFill: '#D1FAE5'
    },
    {
      icon: Database,
      title: 'Lưu trữ lịch sử',
      desc: 'Dễ dàng tra cứu và quản lý lịch sử yêu cầu.',
      ringCls: 'bg-amber-100/80 text-[#D97706] ring-amber-50',
      borderCls: 'border-amber-100/90',
      waveFill: '#FEF3C7'
    }
  ];

  return (
    <div className="bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]">
      {/* 1. Full-bleed Hero Banner */}
      <section className="relative overflow-hidden bg-[#E6F1FF] min-h-[360px] sm:min-h-[420px] lg:min-h-[470px] flex items-center border-b border-blue-100">
        <img
          src="/veyra-hero-banner.jpg"
          alt="VEYRA Smart Work Management"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[78%_top] sm:object-top"
        />
        {/* Gentle left-only readability fade so the right side stays 100% crisp & natural */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F9FF]/88 via-[#EBF4FF]/70 to-transparent md:bg-gradient-to-r md:from-[#F2F8FF]/90 md:via-[#ECF4FF]/45 md:to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14 lg:py-16">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-2xl sm:text-4xl lg:text-[38px] lg:whitespace-nowrap font-extrabold text-[#0C2B64] tracking-tight leading-[1.15]">
              VEYRA - Smart Work Management
            </h1>
            <p className="text-sm sm:text-lg text-[#0C2B64]/85 font-semibold leading-relaxed max-w-xl">
              Tiếp nhận, theo dõi và xử lý yêu cầu 24/7,
              <br className="hidden sm:inline" /> nhanh chóng, minh bạch và chuyên nghiệp.
            </p>

            {/* 4 Pastel Commitment Pills */}
            <div className="flex flex-wrap gap-2 sm:gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FEF3C7]/95 border border-amber-200/80 text-xs font-bold text-[#0C2B64] shadow-sm">
                <Clock className="w-3.5 h-3.5 text-[#0C2B64]" />
                Tiếp nhận 24/7
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#E0F2FE]/95 border border-sky-200/80 text-xs font-bold text-[#0C2B64] shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0284C7]" />
                Minh bạch
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FEF3C7]/95 border border-amber-200/80 text-xs font-bold text-[#0C2B64] shadow-sm">
                <Zap className="w-3.5 h-3.5 text-[#EA580C]" />
                Xử lý nhanh
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FEF3C7]/95 border border-amber-200/80 text-xs font-bold text-[#0C2B64] shadow-sm">
                <Handshake className="w-3.5 h-3.5 text-[#0C2B64]" />
                Đồng hành
              </span>
            </div>

            {/* Quick Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-2xl p-1.5 border border-blue-200/80 shadow-[0_12px_30px_-8px_rgba(12,43,100,0.22)] max-w-xl gap-1.5">
              <div className="flex items-center flex-1 px-3 gap-2">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  value={heroCode}
                  onChange={(e) => setHeroCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && heroCode.trim()) onQuickTrack(heroCode.trim());
                  }}
                  placeholder="Nhập mã phiếu yêu cầu (VD: YC-2026-001)"
                  className="w-full py-2.5 text-xs sm:text-sm bg-transparent focus:outline-none text-slate-800 placeholder:text-slate-400"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (heroCode.trim()) onQuickTrack(heroCode.trim());
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-all shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Tra cứu ngay</span>
              </button>
            </div>

            {/* 2 Action Buttons */}
            <div className="flex flex-col xs:flex-row sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={onGoSubmit}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C2B64] hover:bg-[#143B82] text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Gửi yêu cầu mới</span>
              </button>
              <button
                type="button"
                onClick={onGoGuide}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/95 hover:bg-white text-[#0C2B64] border border-slate-200/90 text-xs sm:text-sm font-bold shadow-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#1D7AFC]" />
                <span>Xem hướng dẫn SLA</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quy trình xử lý 4 bước */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-12 pb-6 space-y-7">
        <div className="text-center space-y-1.5">
          <div className="flex items-center justify-center gap-4">
            <span className="hidden sm:block h-px w-24 md:w-44 bg-slate-200" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0C2B64]">
              Quy trình xử lý 4 bước
            </h2>
            <span className="hidden sm:block h-px w-24 md:w-44 bg-slate-200" />
          </div>
          <p className="text-xs sm:text-sm text-[#0C2B64]/70 font-semibold">
            Đơn giản – Nhanh chóng – Hiệu quả
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {steps.map((item, idx) => (
            <div key={item.num} className="relative flex items-center">
              <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_10px_28px_-10px_rgba(15,49,138,0.12)] hover:shadow-[0_14px_34px_-10px_rgba(15,49,138,0.18)] hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4 min-h-[178px]">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#0C2B64] text-white text-sm font-extrabold flex items-center justify-center shrink-0 shadow-sm">
                    {item.num}
                  </span>
                  <div className="leading-snug">
                    <div className="text-xs font-bold text-[#0C2B64]/75">{item.step}</div>
                    <div className="text-sm font-extrabold text-[#0C2B64]">{item.title}</div>
                  </div>
                </div>
                <div className="flex justify-center items-center pt-1">
                  <StepIllustration step={item.num} />
                </div>
              </div>
              {idx < steps.length - 1 && (
                <ChevronRight className="hidden lg:block w-5 h-5 text-blue-400 shrink-0 -mr-4 ml-1 z-10" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Giá trị dịch vụ của VEYRA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-7">
        <div className="flex items-center justify-center gap-4">
          <span className="hidden sm:block h-px w-24 md:w-44 bg-slate-200" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0C2B64] text-center">
            Giá trị dịch vụ của VEYRA
          </h2>
          <span className="hidden sm:block h-px w-24 md:w-44 bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {pillars.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`relative overflow-hidden bg-white rounded-2xl border p-6 shadow-[0_10px_28px_-10px_rgba(15,49,138,0.1)] hover:shadow-[0_14px_32px_-10px_rgba(15,49,138,0.16)] transition-shadow flex items-start gap-4 ${card.borderCls}`}
              >
                <svg
                  viewBox="0 0 400 48"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-9 opacity-85"
                  aria-hidden="true"
                >
                  <path
                    d="M0,26 C110,48 260,4 400,24 L400,48 L0,48 Z"
                    fill={card.waveFill}
                  />
                </svg>

                <div
                  className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center shrink-0 ring-4 ${card.ringCls}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="relative z-10 space-y-1">
                  <h3 className="font-extrabold text-base text-[#0C2B64]">{card.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#0C2B64]/75 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Full-bleed CTA Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0A2E6E] via-[#1245A8] to-[#0B3175] text-white mt-2">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 hidden md:block bg-gradient-to-l from-sky-300/15 via-blue-400/5 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-8 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Headphones className="w-7 h-7 text-sky-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">
                Cùng VEYRA, trải nghiệm dịch vụ quản lý công việc thông minh hơn!
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 mt-0.5">
                Gửi yêu cầu ngay hôm nay để được hỗ trợ nhanh chóng.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoSubmit}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-4px_rgba(249,115,22,0.55)] shrink-0 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Gửi yêu cầu ngay</span>
          </button>
        </div>
      </section>
    </div>
  );
}
