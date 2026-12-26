import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, RefreshCw, Send, ShieldCheck, X } from 'lucide-react';
import { useToast } from '../../../app/ToastContext';
import { apiClient, extractApiErrorMessage } from '../../../lib/apiClient';

export function ForgotPasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pushToast } = useToast();
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/auth/forgot-password', { email });
      pushToast('Mã OTP 6 số đã được gửi (xem Email hoặc log Terminal)', 'info');
      setOtpSent(true);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/auth/reset-password', {
        email,
        ma_otp: otp,
        mat_khau_moi: newPass
      });
      pushToast('Đặt lại mật khẩu thành công! Vui lòng đăng nhập.', 'success');
      setOtpSent(false);
      setOtp('');
      setNewPass('');
      onClose();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0C2B64] via-[#0B3B8C] to-[#0A2558] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-extrabold text-sm sm:text-base">
            <span className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </span>
            <span>Quên mật khẩu?</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/15 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs">
          {/* Step 1: Request OTP */}
          <form onSubmit={(e) => void handleRequestOtp(e)} className="space-y-3">
            <div className="rounded-xl bg-[#EBF3FF] px-3.5 py-2.5 flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0B3B8C] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <div>
                <div className="font-extrabold text-[#0C2B64]">Yêu cầu mã xác thực OTP</div>
                <div className="text-[11px] text-[#0C2B64]/75">
                  Vui lòng nhập Email tài khoản đã đăng ký để nhận mã OTP.
                </div>
              </div>
            </div>

            <div className="relative">
              <Mail className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email tài khoản"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md disabled:opacity-60 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>{otpSent ? 'Gửi lại mã OTP' : 'Gửi mã OTP'}</span>
            </button>
          </form>

          {/* Step 2: Confirm OTP & Reset Password */}
          <form onSubmit={(e) => void handleReset(e)} className="space-y-3 pt-1 border-t border-slate-100">
            <div className="rounded-xl bg-[#EBF3FF] px-3.5 py-2.5 flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0B3B8C] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <div>
                <div className="font-extrabold text-[#0C2B64]">
                  Xác nhận OTP &amp; Đặt lại mật khẩu mới
                </div>
                <div className="text-[11px] text-[#0C2B64]/75">
                  Vui lòng nhập mã OTP và mật khẩu mới để khôi phục tài khoản.
                </div>
              </div>
            </div>

            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
              <input
                required
                maxLength={6}
                minLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Mã OTP (6 ký tự)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#0B3B8C] absolute left-3.5 top-3" />
              <input
                type={showNewPass ? 'text' : 'password'}
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-10 py-2.5 text-sm text-[#0C2B64] focus:bg-white focus:border-[#0B3B8C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPass((v) => !v)}
                className="absolute right-3 top-3 text-slate-400 hover:text-[#0C2B64]"
              >
                {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 rounded-xl border border-[#0C2B64]/30 text-[#0C2B64] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại</span>
              </button>
              <button
                type="submit"
                disabled={loading}
                className="py-2.5 rounded-xl bg-[#0B3B8C] hover:bg-[#0C2B64] text-white font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-60"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Đặt lại mật khẩu</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
