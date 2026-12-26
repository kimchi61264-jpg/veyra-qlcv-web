import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  Info,
  Lightbulb,
  Send,
  Settings,
  ShieldCheck,
  XCircle
} from 'lucide-react';
import type { WorkGroupItem } from '../../../types/qlcv';

function GuideStepSvg({ step }: { step: number }) {
  if (step === 1) {
    return (
      <svg viewBox="0 0 96 76" className="w-20 h-16 shrink-0" aria-hidden="true">
        <circle cx="48" cy="38" r="34" fill="#EFF6FF" />
        <rect x="20" y="18" width="56" height="36" rx="5" fill="#DBEAFE" stroke="#1D7AFC" strokeWidth="2" />
        <rect x="25" y="23" width="46" height="26" rx="2" fill="#FFFFFF" />
        <rect x="30" y="29" width="24" height="3.5" rx="1.5" fill="#93C5FD" />
        <rect x="30" y="36" width="32" height="3.5" rx="1.5" fill="#BFDBFE" />
        <path d="M13 56h70l-4 6H17l-4-6z" fill="#64748B" />
        <path d="M58 38l12 6-4.5 2.5 3.5 6.5-3 1.5-3.5-6.5-4.5 2.5V38z" fill="#0C2B64" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg viewBox="0 0 96 76" className="w-20 h-16 shrink-0" aria-hidden="true">
        <circle cx="48" cy="38" r="34" fill="#EFF6FF" />
        <rect x="21" y="23" width="48" height="32" rx="6" fill="#2563EB" />
        <path d="M23 26l22 15 22-15" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="67" cy="51" r="11" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M62 51l3.5 3.5 6.5-6.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 96 76" className="w-20 h-16 shrink-0" aria-hidden="true">
      <circle cx="48" cy="38" r="34" fill="#EFF6FF" />
      <rect x="24" y="14" width="36" height="46" rx="5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
      <rect x="30" y="22" width="22" height="3.5" rx="1.5" fill="#BFDBFE" />
      <rect x="30" y="30" width="18" height="3.5" rx="1.5" fill="#DBEAFE" />
      <circle cx="48" cy="38" r="12" fill="#E0F2FE" stroke="#0C2B64" strokeWidth="2.5" />
      <path d="M57 47l7 7" stroke="#0C2B64" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="67" cy="52" r="10" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M67 47v5l3.5 2" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function GuestGuideTab({
  groups,
  onGoSubmit
}: {
  groups: WorkGroupItem[];
  onGoSubmit: () => void;
}) {
  const slaRows = groups.flatMap((g) =>
    g.loai_cong_viecs.map((t) => ({
      maNhom: g.ma_nhom,
      tenNhom: g.ten_nhom,
      tenLoai: t.ten_loai,
      slaGio: t.sla_gio_mac_dinh ?? 8
    }))
  );

  const guideSteps = [
    {
      num: 1,
      step: 'Bước 1',
      desc: 'Điền thông tin & gửi phiếu yêu cầu'
    },
    {
      num: 2,
      step: 'Bước 2',
      desc: 'Lưu mã phiếu tự động được cấp'
    },
    {
      num: 3,
      step: 'Bước 3',
      desc: 'Tra cứu tiến độ & nhận kết quả'
    }
  ];

  const statusMeanings = [
    {
      icon: Clock,
      label: 'Chờ tiếp nhận',
      desc: 'Yêu cầu của bạn đang chờ được tiếp nhận.',
      iconColor: 'text-[#0C2B64]',
      pillCls: 'bg-[#E0ECFF] text-[#0C2B64]'
    },
    {
      icon: CheckCircle2,
      label: 'Đã tiếp nhận',
      desc: 'Yêu cầu đã được tiếp nhận và phân công xử lý.',
      iconColor: 'text-[#16A34A]',
      pillCls: 'bg-[#DCFCE7] text-[#15803D]'
    },
    {
      icon: Settings,
      label: 'Đang triển khai',
      desc: 'Yêu cầu đang được xử lý theo kế hoạch.',
      iconColor: 'text-[#F97316]',
      pillCls: 'bg-[#FFEDD5] text-[#C2410C]'
    },
    {
      icon: Flag,
      label: 'Hoàn thành',
      desc: 'Yêu cầu đã được xử lý thành công.',
      iconColor: 'text-[#16A34A]',
      pillCls: 'bg-[#DCFCE7] text-[#15803D]'
    },
    {
      icon: XCircle,
      label: 'Từ chối',
      desc: 'Yêu cầu không được xử lý. Vui lòng liên hệ để biết thêm chi tiết.',
      iconColor: 'text-[#DC2626]',
      pillCls: 'bg-[#FEE2E2] text-[#B91C1C]'
    }
  ];

  return (
    <div className="bg-gradient-to-b from-[#F4F8FF] via-[#F8FAFC] to-[#EEF4FF] pb-12">
      {/* 1. Full-bleed Hero Banner */}
      <section className="relative overflow-hidden bg-[#E6F1FF] min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] flex items-center border-b border-blue-100">
        <img
          src="/veyra-hero-banner.jpg"
          alt="VEYRA Hướng dẫn và Cam kết SLA"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[80%_top] sm:object-top"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F9FF]/90 via-[#EBF4FF]/70 to-transparent md:bg-gradient-to-r md:from-[#F2F8FF]/92 md:via-[#ECF4FF]/50 md:to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0C2B64] tracking-tight">
              Hướng dẫn &amp; Cam kết SLA
            </h1>
            <p className="text-sm sm:text-base text-[#0C2B64]/85 font-semibold">
              Hướng dẫn sử dụng hệ thống và thông tin thời gian xử lý cam kết
            </p>
            <div className="w-16 h-1 rounded-full bg-[#F97316]" />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 space-y-7">
        {/* 2. Hướng dẫn 3 bước sử dụng */}
        <section className="space-y-0">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-t-2xl bg-[#0B3B8C] text-white text-xs sm:text-sm font-extrabold shadow-sm">
            <Lightbulb className="w-4 h-4 text-amber-300" />
            <span>Hướng dẫn 3 bước sử dụng</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 pt-2">
            {guideSteps.map((item, idx) => (
              <div key={item.num} className="relative flex items-center">
                <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_10px_28px_-10px_rgba(12,43,100,0.12)] flex items-center gap-4">
                  <GuideStepSvg step={item.num} />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#0B3B8C] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        {item.num}
                      </span>
                      <span className="text-sm font-extrabold text-[#0C2B64]">{item.step}</span>
                    </div>
                    <p className="text-xs sm:text-[13px] font-bold text-[#0C2B64]/85 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
                {idx < guideSteps.length - 1 && (
                  <ChevronRight className="hidden md:block w-5 h-5 text-blue-400 shrink-0 -mr-4 ml-1 z-10" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 3. Bảng Cam kết Thời gian Xử lý (SLA) */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-2.5 font-extrabold text-sm sm:text-base">
            <ShieldCheck className="w-5 h-5 text-amber-300 shrink-0" />
            <span>Cam kết Thời gian Xử lý (SLA)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left min-w-[640px]">
              <thead className="bg-[#F4F8FF] text-[#0C2B64] font-extrabold border-b border-blue-100">
                <tr>
                  <th className="px-5 py-3.5 w-32">Mã nhóm</th>
                  <th className="px-5 py-3.5">Tên loại/nhóm công việc</th>
                  <th className="px-5 py-3.5">Thời gian phản hồi tiêu chuẩn</th>
                  <th className="px-5 py-3.5">Mô tả phạm vi xử lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[#0C2B64]">
                {slaRows.map((row, index) => (
                  <tr key={`${row.maNhom}-${index}`} className="hover:bg-blue-50/35 transition-colors">
                    <td className="px-5 py-3.5 font-extrabold text-[#0C2B64]">{row.maNhom}</td>
                    <td className="px-5 py-3.5 font-bold">{row.tenLoai}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0B3B8C]">
                      Trong vòng {row.slaGio} giờ làm việc
                    </td>
                    <td className="px-5 py-3.5 text-[#0C2B64]/80">{row.tenNhom}</td>
                  </tr>
                ))}
                {slaRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-400">
                      Đang tải danh mục dịch vụ...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Ý nghĩa các Trạng thái Phiếu */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-2.5 font-extrabold text-sm sm:text-base">
            <Info className="w-5 h-5 text-sky-200 shrink-0" />
            <span>Ý nghĩa các Trạng thái Phiếu</span>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statusMeanings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center text-center p-3 rounded-xl bg-slate-50/60 border border-slate-100 space-y-2.5"
                >
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                  <span
                    className={`px-3.5 py-1 rounded-full text-xs font-extrabold ${item.pillCls}`}
                  >
                    {item.label}
                  </span>
                  <p className="text-xs text-[#0C2B64]/80 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Bottom CTA */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <span className="hidden sm:block h-px w-32 md:w-52 bg-blue-200/80" />
          <button
            type="button"
            onClick={onGoSubmit}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-extrabold shadow-[0_10px_24px_-6px_rgba(249,115,22,0.55)] transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Gửi yêu cầu mới</span>
          </button>
          <span className="hidden sm:block h-px w-32 md:w-52 bg-blue-200/80" />
        </div>
      </div>
    </div>
  );
}
