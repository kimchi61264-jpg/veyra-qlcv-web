import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  LogIn,
  Mail,
  PenLine,
  Phone,
  Settings,
  Shield,
  ShieldCheck,
  TrendingUp,
  User,
  UserPlus,
  Users
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';
import { extractApiErrorMessage } from '../../lib/apiClient';
import { ForgotPasswordModal } from './components/ForgotPasswordModal';

const DEV_ACCOUNTS = [
  { label: 'Admin', email: 'admin@qlcv.vn', icon: Shield, cls: 'bg-[#FFF1F2] border-[#FECDD3] text-[#DC2626]' },
  { label: 'Giám đốc', email: 'giamdoc@qlcv.vn', icon: User, cls: 'bg-[#EFF6FF] border-[#C7DCFF] text-[#1D4ED8]' },
  { label: 'Trưởng phòng', email: 'truongphong.it@qlcv.vn', icon: Users, cls: 'bg-[#EEFCF4] border-[#BCEFD2] text-[#15803D]' },
  { label: 'Nhân viên', email: 'nam.lh@qlcv.vn', icon: User, cls: 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]' },
  { label: 'Người yêu cầu', email: 'yeucau@qlcv.vn', icon: UserPlus, cls: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#7C3AED]' }
];

export function LoginPage() {
  const { login, register } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(loginEmail, loginPass);
      pushToast('Đăng nhập thành công', 'success');
      navigate('/');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        ho_ten: regName,
        email: regEmail,
        mat_khau: regPass,
        so_dien_thoai: regPhone || undefined
      });
      pushToast('Đăng ký thành công! Bạn có thể đăng nhập ngay bên trái.', 'success');
      setLoginEmail(regEmail);
      setRegName('');
      setRegEmail('');
      setRegPass('');
      setRegPhone('');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (devEmail: string) => {
    setSubmitting(true);
    try {
      await login(devEmail, 'Qlcv@2026');
      pushToast(`Đã đăng nhập nhanh: ${devEmail}`, 'success');
      navigate('/');
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E6F1FF] flex flex-col justify-between relative overflow-hidden">
      {/* Full-page Background Image */}
      <img
        src="/veyra-login-bg.jpg"
        alt="VEYRA Background"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EFF6FF]/82 via-[#EFF6FF]/35 to-transparent" />

      {/* Top Header */}
      <header className="w-full bg-white/95 backdrop-blur-sm border-b border-blue-100 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/veyra-logo.jpg"
              alt="VEYRA"
              className="w-10 h-10 rounded-full object-cover shadow-sm ring-2 ring-blue-100 bg-white shrink-0"
            />
            <div className="font-extrabold text-sm sm:text-base text-[#0C2B64] tracking-tight">
              VEYRA <span className="font-bold text-[#0C2B64] hidden sm:inline">- Smart Work Management</span>
            </div>
          </div>

          <Link
            to="/portal"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B3B8C] hover:bg-[#0C2B64] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <span>Cổng Khách hàng →</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center relative z-10">
        {/* Left Hero Column */}
        <div className="lg:col-span-4 space-y-5">
          <div className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2B64] leading-tight">
              Quản trị công việc
              <br />
              <span className="text-[#1D7AFC]">Thông minh hơn</span>
              <br />
              Hiệu quả hơn
            </h1>
            <div className="flex items-center gap-1.5">
              <span className="w-12 h-1 rounded-full bg-[#F97316]" />
              <span className="w-6 h-1 rounded-full bg-[#1D7AFC]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm">
            {[
              { icon: Settings, text: 'Tối ưu quy trình làm việc' },
              { icon: TrendingUp, text: 'Nâng cao năng suất' },
              { icon: ShieldCheck, text: 'Bảo mật tuyệt đối' },
              { icon: Headphones, text: 'Hỗ trợ 24/7' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="bg-white/90 backdrop-blur-sm border border-blue-100 rounded-2xl p-3.5 shadow-sm flex flex-col items-center text-center gap-2"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0B3B8C] text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-extrabold text-[#0C2B64] leading-snug">
                    {item.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Card: Đăng nhập */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 shadow-[0_14px_38px_-10px_rgba(12,43,100,0.22)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">Đăng nhập</h2>
              <p className="text-[11px] text-blue-100">Đăng nhập để sử dụng hệ thống</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
              <div className="relative">
                <Mail className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Mật khẩu"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-[#0C2B64]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-xs font-bold text-[#0B3B8C] hover:underline"
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-60 transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập</span>
              </button>
            </form>

            {import.meta.env.DEV && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="text-[11px] text-center text-[#0C2B64]/75 font-bold">
                  Hoặc đăng nhập nhanh (DEV/Demo • <code className="font-extrabold">Qlcv@2026</code>)
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {DEV_ACCOUNTS.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.email}
                        type="button"
                        disabled={submitting}
                        onClick={() => void quickLogin(acc.email)}
                        className={`rounded-xl border p-2 flex flex-col items-center justify-center gap-1 hover:scale-105 transition-transform ${acc.cls}`}
                        title={acc.email}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[9px] font-bold leading-tight text-center">
                          {acc.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Đăng ký tài khoản */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-blue-100 shadow-[0_14px_38px_-10px_rgba(12,43,100,0.22)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white px-5 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <PenLine className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">Đăng ký tài khoản</h2>
              <p className="text-[11px] text-blue-100">Tạo tài khoản để sử dụng hệ thống</p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-3.5">
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-3">
              <div className="relative">
                <User className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  required
                  minLength={2}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Họ và tên"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  type={showRegPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-[#0C2B64]"
                >
                  {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <Phone className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
                <input
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="Số điện thoại (tùy chọn)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-60 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Đăng ký</span>
              </button>
            </form>

            <Link
              to="/portal"
              className="w-full py-2.5 rounded-xl border border-blue-200 text-[#0C2B64] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Mở Cổng Khách hàng (Không cần tài khoản)</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#091E42] text-slate-200 py-4 px-4 sm:px-8 text-xs relative z-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-300" />
            <span>Bảo mật thông tin • An toàn dữ liệu • Đồng hành cùng bạn</span>
          </div>
          <span className="font-semibold">VEYRA © 2026. All rights reserved.</span>
        </div>
      </footer>
      <ForgotPasswordModal open={showForgot} onClose={() => setShowForgot(false)} />
    </div>
  );
}
