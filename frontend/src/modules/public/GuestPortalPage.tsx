import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  HelpCircle,
  Home,
  Lock,
  Mail,
  Phone,
  Send
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';
import { extractApiErrorMessage } from '../../lib/apiClient';
import type { MucDoUuTien, TrangThaiYeuCau, WorkGroupItem } from '../../types/qlcv';
import { GuestSupportTab } from './components/GuestPortalSections';
import { GuestGuideTab } from './components/GuestGuideTab';
import { GuestHomeTab } from './components/GuestHomeTab';
import { GuestRequestPortalTab } from './components/GuestRequestPortalTab';
import { publicApi, PublicTrackingResult } from './public.api';

const RECENT_TICKETS_KEY = 'qlcv_guest_recent_tickets';

const TIMELINE_STEPS: Array<{ key: TrangThaiYeuCau; label: string }> = [
  { key: 'CHO_TIEP_NHAN', label: 'Chờ tiếp nhận' },
  { key: 'DA_TIEP_NHAN', label: 'Đã tiếp nhận' },
  { key: 'DANG_TRIEN_KHAI', label: 'Đang triển khai' },
  { key: 'HOAN_THANH', label: 'Hoàn thành' }
];

type PortalSection = 'home' | 'portal' | 'guide' | 'support';

export function GuestPortalPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [section, setSection] = useState<PortalSection>('home');
  const [groups, setGroups] = useState<WorkGroupItem[]>([]);

  const [tenKhachHang, setTenKhachHang] = useState('');
  const [emailKhachHang, setEmailKhachHang] = useState('');
  const [sdtKhachHang, setSdtKhachHang] = useState('');
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [maLoai, setMaLoai] = useState('');
  const [uuTien, setUuTien] = useState<MucDoUuTien>('TRUNG_BINH');
  const [deadlineMongMuon, setDeadlineMongMuon] = useState('');
  const [taiLieuUrl, setTaiLieuUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);

  const [recentCodes, setRecentCodes] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_TICKETS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [searchCode, setSearchCode] = useState('');
  const [trackingResult, setTrackingResult] = useState<PublicTrackingResult | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    void publicApi
      .getMetadata()
      .then((wg) => {
        setGroups(wg);
        const first = wg[0]?.loai_cong_viecs[0]?.ma_loai;
        if (first) setMaLoai(first);
      })
      .catch(() => {
        // silent
      });
  }, []);

  const saveRecentCode = (code: string) => {
    setRecentCodes((prev) => {
      const next = [code, ...prev.filter((c) => c !== code)].slice(0, 5);
      localStorage.setItem(RECENT_TICKETS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      setTaiLieuUrl(await publicApi.uploadFile(file));
      pushToast('Đã tải lên tài liệu đính kèm', 'success');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleTrack = async (codeToLookup?: string) => {
    const target = (codeToLookup ?? searchCode).trim();
    if (!target) {
      pushToast('Vui lòng nhập mã phiếu yêu cầu (VD: YC-...)', 'error');
      return;
    }
    setSearchCode(target);
    setSearching(true);
    try {
      const res = await publicApi.trackRequest(target);
      setTrackingResult(res);
      saveRecentCode(res.ma_yeu_cau);
    } catch (err) {
      setTrackingResult(null);
      pushToast(extractApiErrorMessage(err, 'Không tìm thấy mã phiếu'), 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const code = await publicApi.submitRequest({
        ten_khach_hang: tenKhachHang,
        email_khach_hang: emailKhachHang,
        sdt_khach_hang: sdtKhachHang || null,
        tieu_de: tieuDe,
        noi_dung: noiDung,
        ma_loai: maLoai,
        muc_do_uu_tien: uuTien,
        deadline_mong_muon: deadlineMongMuon || null,
        tai_lieu_url: taiLieuUrl || null
      });
      setReceiptCode(code);
      saveRecentCode(code);
      pushToast(`Đã gửi yêu cầu thành công! Mã phiếu: ${code}`, 'success');
      void handleTrack(code);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const allTypes = groups.flatMap((g) => g.loai_cong_viecs);
  const avgTaskPct = trackingResult?.cong_viecs.length
    ? Math.round(
        trackingResult.cong_viecs.reduce((s, c) => s + c.phan_tram_hoan_thanh, 0) /
          trackingResult.cong_viecs.length
      )
    : trackingResult?.trang_thai === 'HOAN_THANH'
      ? 100
      : trackingResult?.trang_thai === 'DA_TIEP_NHAN'
        ? 25
        : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => setSection('home')} className="flex items-center gap-2.5 text-left">
              <img
                src="/veyra-logo.jpg"
                alt="VEYRA"
                className="w-10 h-10 rounded-full object-cover shadow-sm ring-2 ring-blue-100 bg-white shrink-0"
              />
              <div className="leading-tight">
                <div className="font-extrabold text-sm sm:text-base text-[#0C2B64] tracking-tight">
                  VEYRA <span className="font-bold text-[#0C2B64] hidden sm:inline">- Smart Work Management</span>
                </div>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1.5">
              {[
                { id: 'home', label: 'Trang chủ', icon: Home },
                { id: 'portal', label: 'Gửi & Tra cứu', icon: Send },
                { id: 'guide', label: 'Hướng dẫn', icon: BookOpen },
                { id: 'support', label: 'Hỗ trợ & FAQ', icon: HelpCircle }
              ].map((nav) => {
                const Icon = nav.icon;
                const active = section === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => setSection(nav.id as PortalSection)}
                    className={`relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#0B3B8C] text-white shadow-sm'
                        : 'text-[#0C2B64] hover:bg-blue-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{nav.label}</span>
                    {active && (
                      <span className="absolute -bottom-1 left-3 right-3 h-0.5 rounded-full bg-[#F97316]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <Link
            to={user ? '/' : '/login'}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B3B8C] hover:bg-[#0C2B64] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{user ? `Vào hệ thống (${user.ho_ten})` : 'Đăng nhập nội bộ'}</span>
          </Link>
        </div>

        {/* Mobile Nav (Synced with Desktop) */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex gap-1.5 overflow-x-auto bg-white">
          {[
            { id: 'home', label: 'Trang chủ', icon: Home },
            { id: 'portal', label: 'Gửi & Tra cứu', icon: Send },
            { id: 'guide', label: 'Hướng dẫn', icon: BookOpen },
            { id: 'support', label: 'Hỗ trợ & FAQ', icon: HelpCircle }
          ].map((nav) => {
            const Icon = nav.icon;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setSection(nav.id as PortalSection)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  section === nav.id
                    ? 'bg-[#0B3B8C] text-white shadow-sm'
                    : 'bg-blue-50/70 text-[#0C2B64]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 w-full">
        {section === 'home' && (
          <GuestHomeTab
            onGoSubmit={() => setSection('portal')}
            onGoGuide={() => setSection('guide')}
            onQuickTrack={(code) => {
              setSection('portal');
              void handleTrack(code);
            }}
          />
        )}

        {section === 'guide' && (
          <GuestGuideTab groups={groups} onGoSubmit={() => setSection('portal')} />
        )}

        {section === 'support' && <GuestSupportTab onGoSubmit={() => setSection('portal')} />}

        {section === 'portal' && (
          <GuestRequestPortalTab
            allTypes={allTypes}
            tenKhachHang={tenKhachHang}
            setTenKhachHang={setTenKhachHang}
            emailKhachHang={emailKhachHang}
            setEmailKhachHang={setEmailKhachHang}
            sdtKhachHang={sdtKhachHang}
            setSdtKhachHang={setSdtKhachHang}
            maLoai={maLoai}
            setMaLoai={setMaLoai}
            uuTien={uuTien}
            setUuTien={setUuTien}
            deadlineMongMuon={deadlineMongMuon}
            setDeadlineMongMuon={setDeadlineMongMuon}
            tieuDe={tieuDe}
            setTieuDe={setTieuDe}
            noiDung={noiDung}
            setNoiDung={setNoiDung}
            taiLieuUrl={taiLieuUrl}
            setTaiLieuUrl={setTaiLieuUrl}
            uploading={uploading}
            submitting={submitting}
            receiptCode={receiptCode}
            handleUpload={handleUpload}
            handleSubmit={handleSubmit}
            searchCode={searchCode}
            setSearchCode={setSearchCode}
            searching={searching}
            recentCodes={recentCodes}
            trackingResult={trackingResult}
            avgTaskPct={avgTaskPct}
            timelineSteps={TIMELINE_STEPS}
            handleTrack={handleTrack}
          />
        )}
      </main>

      <footer className="bg-[#091E42] text-slate-200 py-5 px-4 sm:px-8 text-xs border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2.5 font-bold">
            <img
              src="/veyra-logo.jpg"
              alt="VEYRA"
              className="w-7 h-7 rounded-full object-cover ring-1 ring-white/30 bg-white"
            />
            <span>VEYRA © 2026</span>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 sm:gap-5 text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-300" />
              Giờ làm việc: 8:00 – 17:30 (Thứ 2 – Thứ 6)
            </span>
            <span className="hidden lg:block h-4 w-px bg-white/20" />
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-sky-300" />
              Liên hệ hỗ trợ: 1900 1234
            </span>
            <span className="hidden lg:block h-4 w-px bg-white/20" />
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-sky-300" />
              support@veyra.vn
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
