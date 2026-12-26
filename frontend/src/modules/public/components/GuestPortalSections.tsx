import { ChevronDown, ChevronRight, Clock, Headphones, HelpCircle, Mail, Phone, Send } from 'lucide-react';
import { useState } from 'react';

interface FaqItem {
  q: string;
  steps?: string[];
  a?: string;
}

const FAQS: FaqItem[] = [
  {
    q: 'Làm thế nào khi quên mã phiếu yêu cầu?',
    steps: [
      'Truy cập trang “Gửi & Tra cứu” trên cùng trình duyệt đã gửi để xem mục “Phiếu gần đây”.',
      'Nếu dùng thiết bị khác, liên hệ Hotline 1900 1234 hoặc Email support@veyra.vn kèm họ tên / email đã gửi.',
      'Nhấn “Tra cứu” sau khi nhận lại mã phiếu để theo dõi tiến độ xử lý.'
    ]
  },
  {
    q: 'Thời gian phản hồi tối đa sau khi gửi phiếu là bao lâu?',
    a: 'Các yêu cầu thông thường được tiếp nhận và phản hồi trong vòng 1–4 giờ làm việc tùy nhóm công việc. Yêu cầu mức Khẩn cấp được cảnh báo ngay lập tức tới Trưởng bộ phận để xử lý trong 30–60 phút.'
  },
  {
    q: 'Hệ thống hỗ trợ đính kèm những định dạng tệp nào?',
    a: 'VEYRA hỗ trợ các định dạng phổ biến gồm ảnh (PNG, JPG, WEBP), tài liệu PDF, Word (.doc, .docx) và bảng tính Excel (.xlsx, .csv) với dung lượng tối đa 10MB mỗi tệp.'
  },
  {
    q: 'Có thể chỉnh sửa hoặc bổ sung thông tin sau khi đã gửi không?',
    a: 'Sau khi gửi phiếu thành công, dữ liệu được khóa để đảm bảo tính minh bạch quy trình. Nếu cần bổ sung tài liệu hoặc điều chỉnh yêu cầu, vui lòng liên hệ trực tiếp Hotline 1900 1234 hoặc gửi phiếu bổ sung kèm mã phiếu cũ.'
  }
];

export function GuestSupportTab({ onGoSubmit }: { onGoSubmit: () => void }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-gradient-to-b from-[#F4F8FF] via-[#F8FAFC] to-[#EEF4FF] pb-12">
      {/* 1. Full-bleed Hero Banner */}
      <section className="relative overflow-hidden bg-[#E6F1FF] min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] flex items-center border-b border-blue-100">
        <img
          src="/veyra-hero-banner.jpg"
          alt="VEYRA Hỗ trợ và Hỏi đáp"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-[80%_top] sm:object-top"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F9FF]/90 via-[#EBF4FF]/70 to-transparent md:bg-gradient-to-r md:from-[#F2F8FF]/92 md:via-[#ECF4FF]/50 md:to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0C2B64] tracking-tight">
              Hỗ trợ &amp; Hỏi đáp (FAQ)
            </h1>
            <p className="text-sm sm:text-base text-[#0C2B64]/85 font-semibold">
              Giải đáp nhanh chóng – Hỗ trợ tận tâm – Đồng hành cùng bạn
            </p>
            <div className="w-16 h-1 rounded-full bg-[#F97316]" />
          </div>
        </div>
      </section>

      {/* 2. Main 2-Column Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: FAQ Accordion */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-2.5 font-extrabold text-sm sm:text-base">
            <HelpCircle className="w-5 h-5 text-sky-200 shrink-0" />
            <span>Câu hỏi Thường gặp (FAQ)</span>
          </div>

          <div className="p-4 sm:p-5 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-xl border transition-all overflow-hidden ${
                    isOpen
                      ? 'border-blue-200 bg-[#F7FAFF] shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-blue-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                          isOpen ? 'bg-[#0B3B8C] text-white' : 'bg-blue-100 text-[#0B3B8C]'
                        }`}
                      >
                        ?
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#0C2B64] leading-snug">
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#0C2B64] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 border-t border-blue-100/70">
                      {item.steps ? (
                        <div className="space-y-2 pt-2 pl-1">
                          {item.steps.map((step, sIdx) => (
                            <div key={step} className="flex items-start gap-2.5 text-xs text-[#0C2B64]/85">
                              <span className="w-5 h-5 rounded-full bg-[#0B3B8C] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                                {sIdx + 1}
                              </span>
                              <span className="leading-relaxed font-medium">{step}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#0C2B64]/85 leading-relaxed pt-2 pl-9 font-medium">
                          {item.a}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Direct Support Info */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-[0_12px_32px_-12px_rgba(12,43,100,0.14)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-2.5 font-extrabold text-sm sm:text-base">
            <Headphones className="w-5 h-5 text-sky-200 shrink-0" />
            <span>Thông tin Liên hệ Hỗ trợ Trực tiếp</span>
          </div>

          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#0B3B8C] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0C2B64]/80">Hotline hỗ trợ khẩn cấp</div>
                <div className="text-lg font-extrabold text-[#EA580C] leading-tight">1900 1234</div>
                <div className="text-[11px] font-semibold text-[#0C2B64]/65">(Hỗ trợ 24/7)</div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#0B3B8C] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0C2B64]/80">Email tiếp nhận hỗ trợ</div>
                <div className="text-sm sm:text-base font-extrabold text-[#0C2B64] truncate">
                  support@veyra.vn
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFF] border border-blue-100 p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#0B3B8C] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0C2B64]/80">Giờ làm việc hành chính</div>
                <div className="text-sm font-extrabold text-[#0C2B64]">
                  8:00 – 17:30 (Thứ 2 – Thứ 6)
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onGoSubmit}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_-6px_rgba(249,115,22,0.55)] transition-all mt-1"
            >
              <Send className="w-4 h-4" />
              <span>Gửi phiếu yêu cầu ngay</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
