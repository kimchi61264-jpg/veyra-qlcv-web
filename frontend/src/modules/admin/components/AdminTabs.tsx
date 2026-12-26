import React from 'react';
import { Plus, Trash2, UserPlus, X } from 'lucide-react';
import type { DepartmentItem, ScheduleItem, UserProfile, VaiTroHeThong } from '../../../types/qlcv';

interface AdminSchedulesTabProps {
  users: UserProfile[];
  schedules: ScheduleItem[];
  phamVi: 'TOAN_CONG_TY' | 'CA_NHAN';
  setPhamVi: (v: 'TOAN_CONG_TY' | 'CA_NHAN') => void;
  maNguoiDungLich: string;
  setMaNguoiDungLich: (v: string) => void;
  loaiNgay: 'NGHI_LE' | 'NGHI_PHEP' | 'CONG_TAC' | 'TANG_CA';
  setLoaiNgay: (v: 'NGHI_LE' | 'NGHI_PHEP' | 'CONG_TAC' | 'TANG_CA') => void;
  tuNgay: string;
  setTuNgay: (v: string) => void;
  denNgay: string;
  setDenNgay: (v: string) => void;
  ghiChuLich: string;
  setGhiChuLich: (v: string) => void;
  onCreate: (e: React.FormEvent) => void;
  onDelete: (id: string) => void;
}

export function AdminSchedulesTab(p: AdminSchedulesTabProps) {
  return (
    <div className="space-y-5">
      <form onSubmit={p.onCreate} className="bg-white/95 rounded-2xl border border-blue-100/80 p-5 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phạm vi</label>
          <select value={p.phamVi} onChange={(e) => p.setPhamVi(e.target.value as 'TOAN_CONG_TY' | 'CA_NHAN')} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs">
            <option value="TOAN_CONG_TY">Toàn công ty</option>
            <option value="CA_NHAN">Cá nhân</option>
          </select>
        </div>
        {p.phamVi === 'CA_NHAN' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nhân sự</label>
            <select value={p.maNguoiDungLich} onChange={(e) => p.setMaNguoiDungLich(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs">
              {p.users.map((u) => <option key={u.ma_nguoi_dung} value={u.ma_nguoi_dung}>{u.ho_ten}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Loại ngày</label>
          <select value={p.loaiNgay} onChange={(e) => p.setLoaiNgay(e.target.value as 'NGHI_LE' | 'NGHI_PHEP' | 'CONG_TAC' | 'TANG_CA')} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs">
            <option value="NGHI_LE">Nghỉ lễ</option>
            <option value="NGHI_PHEP">Nghỉ phép</option>
            <option value="CONG_TAC">Công tác</option>
            <option value="TANG_CA">Tăng ca</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Từ ngày → Đến ngày</label>
          <div className="flex gap-1.5">
            <input type="date" value={p.tuNgay} onChange={(e) => p.setTuNgay(e.target.value)} className="w-1/2 rounded-xl border border-slate-200 px-2 py-2 text-xs" />
            <input type="date" value={p.denNgay} onChange={(e) => p.setDenNgay(e.target.value)} className="w-1/2 rounded-xl border border-slate-200 px-2 py-2 text-xs" />
          </div>
        </div>
        <div className="flex gap-2">
          <input value={p.ghiChuLich} onChange={(e) => p.setGhiChuLich(e.target.value)} placeholder="Ghi chú (VD: Lễ 30/4)" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white text-xs font-bold shrink-0">
            <Plus className="w-3.5 h-3.5" /> Thêm
          </button>
        </div>
      </form>

      <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-sm overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F8FAFC] text-slate-500 font-semibold border-b border-slate-100">
            <tr><th className="px-4 py-3">Phạm vi / Nhân sự</th><th className="px-4 py-3">Loại ngày</th><th className="px-4 py-3">Khoảng thời gian</th><th className="px-4 py-3">Ghi chú</th><th className="px-4 py-3 text-right">Xóa</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {p.schedules.map((s) => (
              <tr key={s.ma_lich} className="hover:bg-blue-50/30">
                <td className="px-4 py-3 font-semibold text-[#0F172A]">{s.pham_vi === 'TOAN_CONG_TY' ? 'Toàn công ty' : (s.nguoi_dung?.ho_ten ?? s.ma_nguoi_dung)}</td>
                <td className="px-4 py-3 font-bold text-[#1D7AFC]">{s.loai_ngay}</td>
                <td className="px-4 py-3 text-slate-600">{s.tu_ngay.slice(0, 10)} → {s.den_ngay.slice(0, 10)}</td>
                <td className="px-4 py-3 text-slate-600">{s.ghi_chu ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => p.onDelete(s.ma_lich)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  depts: DepartmentItem[];
  newName: string;
  setNewName: (v: string) => void;
  newEmail: string;
  setNewEmail: (v: string) => void;
  newPass: string;
  setNewPass: (v: string) => void;
  newDept: string;
  setNewDept: (v: string) => void;
  newRole: VaiTroHeThong;
  setNewRole: (v: VaiTroHeThong) => void;
}

export function AdminAddUserModal(p: AddUserModalProps) {
  if (!p.open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <form onSubmit={p.onSubmit} className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-blue-100 overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#1658D8] to-[#0E43B3] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm"><UserPlus className="w-4 h-4" /> <span>Thêm nhân sự mới</span></div>
          <button type="button" onClick={p.onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3 text-xs">
          <div><label className="block font-semibold text-slate-700 mb-1">Họ và tên *</label><input required minLength={2} value={p.newName} onChange={(e) => p.setNewName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" /></div>
          <div><label className="block font-semibold text-slate-700 mb-1">Email *</label><input type="email" required value={p.newEmail} onChange={(e) => p.setNewEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" /></div>
          <div><label className="block font-semibold text-slate-700 mb-1">Mật khẩu khởi tạo *</label><input type="password" required minLength={6} value={p.newPass} onChange={(e) => p.setNewPass(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phòng ban</label>
              <select value={p.newDept} onChange={(e) => p.setNewDept(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2">
                {p.depts.map((d) => <option key={d.ma_phong_ban} value={d.ma_phong_ban}>{d.ten_phong_ban}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vai trò</label>
              <select value={p.newRole} onChange={(e) => p.setNewRole(e.target.value as VaiTroHeThong)} className="w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="NHAN_VIEN">NHAN_VIEN</option>
                <option value="TRUONG_PHONG">TRUONG_PHONG</option>
                <option value="GIAM_DOC">GIAM_DOC</option>
                <option value="ADMIN">ADMIN</option>
                <option value="NGUOI_YEU_CAU">NGUOI_YEU_CAU</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={p.onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Hủy</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1D7AFC] to-[#0D5CE8] text-white font-bold">Tạo tài khoản</button>
          </div>
        </div>
      </form>
    </div>
  );
}
