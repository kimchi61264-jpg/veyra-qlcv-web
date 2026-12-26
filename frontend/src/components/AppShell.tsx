import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ClipboardList,
  FolderKanban,
  GitFork,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  WifiOff,
  X
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { useSocket } from '../app/SocketContext';
import type { VaiTroHeThong } from '../types/qlcv';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  managerOnly?: boolean;
  adminOnly?: boolean;
  hideForRequester?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard KPI', icon: LayoutDashboard, hideForRequester: true },
  { to: '/requests', label: 'Tiếp nhận Yêu cầu', icon: ClipboardList },
  { to: '/planning', label: 'Kế hoạch & Gantt', icon: GitFork, managerOnly: true },
  { to: '/assignments', label: 'Giao việc RACI', icon: UserCheck, managerOnly: true },
  { to: '/workspace', label: 'Không gian Thực thi', icon: FolderKanban, hideForRequester: true },
  { to: '/coordination', label: 'Điều phối & SLA', icon: ShieldAlert, managerOnly: true },
  { to: '/admin', label: 'Quản trị Hệ thống', icon: Settings, adminOnly: true }
];

const ROLE_LABEL_MAP: Record<VaiTroHeThong, string> = {
  ADMIN: 'Quản trị viên',
  GIAM_DOC: 'Giám đốc',
  TRUONG_PHONG: 'Trưởng phòng',
  NHAN_VIEN: 'Nhân viên',
  NGUOI_YEU_CAU: 'Người yêu cầu'
};

function getInitials(name?: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isManagerOrAdmin, isAdmin, logout } = useAuth();
  const { connected, notifications, unreadCount, markRead, markAllRead } = useSocket();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  const isRequester = user?.vai_tro_he_thong === 'NGUOI_YEU_CAU';
  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (item.managerOnly && !isManagerOrAdmin) return false;
    if (item.hideForRequester && isRequester) return false;
    return true;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    navigate(isRequester ? '/requests' : '/workspace');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F8FF] via-[#EEF4FF] to-[#F8FAFC] text-[#0C2B64] flex flex-col lg:flex-row">
      {/* Sidebar Desktop - VEYRA Deep Navy */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-gradient-to-b from-[#0C2B64] via-[#092354] to-[#06173A] text-white shrink-0 shadow-2xl relative overflow-hidden">
        <div className="pointer-events-none absolute -bottom-12 -left-12 w-56 h-56 rounded-full bg-sky-400/10 blur-2xl" />

        <div className="px-5 py-5 flex items-center gap-3 relative z-10 border-b border-white/10">
          <img
            src="/veyra-logo.jpg"
            alt="VEYRA"
            className="w-10 h-10 rounded-full object-cover shadow-md ring-2 ring-white/30 bg-white shrink-0"
          />
          <div className="leading-tight">
            <div className="font-extrabold text-lg tracking-wide">VEYRA</div>
            <div className="text-[10px] text-sky-200 font-semibold tracking-wider uppercase">
              Smart Work Management
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1.5 relative z-10">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#0B3B8C] text-white border-l-4 border-[#F97316] shadow-md'
                      : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 space-y-2.5 relative z-10 border-t border-white/10">
          <div className="rounded-2xl bg-[#0B3B8C]/70 border border-sky-300/20 p-3.5 backdrop-blur-sm shadow-inner">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <TrendingUp className="w-4 h-4 text-[#FB923C]" />
              <span>Kết nối – Hiệu quả</span>
            </div>
            <p className="text-[11px] text-blue-100/80 mt-0.5 pl-6">Phát triển bền vững</p>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-[#EA580C] text-white transition-colors text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-blue-100 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-2.5" />
              <input
                ref={searchInputRef}
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Tìm công việc, dự án, nhân viên... (Ctrl + K)"
                className="w-full rounded-full border border-blue-100 bg-white pl-10 pr-4 py-2 text-xs text-slate-700 shadow-sm focus:border-blue-500 focus:outline-none transition-colors"
              />
            </form>
          </div>

          <div className="flex items-center gap-3 relative">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border shadow-sm ${
                connected
                  ? 'bg-white text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
              title={connected ? 'Đã kết nối Realtime Socket.IO' : 'Đang kết nối lại Realtime'}
            >
              {connected ? (
                <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{connected ? 'Realtime' : 'Offline'}</span>
            </span>

            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative w-9 h-9 rounded-full bg-white text-slate-600 hover:bg-blue-50 border border-blue-100 shadow-sm flex items-center justify-center"
              aria-label="Thông báo"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2.5 bg-white/90 hover:bg-blue-50 border border-blue-100 rounded-full pl-1.5 pr-3.5 py-1 shadow-sm transition-colors text-left"
              title="Hồ sơ cá nhân & Đổi mật khẩu"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white text-[11px] font-bold flex items-center justify-center">
                {getInitials(user?.ho_ten)}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-bold text-slate-800 max-w-[135px] truncate">
                  {user?.ho_ten}
                </div>
                <div className="text-[10px] text-slate-500">
                  {user ? ROLE_LABEL_MAP[user.vai_tro_he_thong] : ''}
                </div>
              </div>
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-40 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-800">
                    Thông báo ({unreadCount} chưa đọc)
                  </span>
                  <button
                    type="button"
                    onClick={() => void markAllRead()}
                    className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Đọc tất cả
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Chưa có thông báo mới
                    </div>
                  ) : (
                    notifications.slice(0, 12).map((n) => (
                      <div
                        key={n.ma_thong_bao}
                        onClick={() => {
                          if (!n.da_doc) void markRead(n.ma_thong_bao);
                          if (n.duong_dan_dich) navigate(n.duong_dan_dich);
                          setNotifOpen(false);
                        }}
                        className={`p-3 cursor-pointer hover:bg-slate-50 ${
                          n.da_doc ? 'opacity-70' : 'bg-blue-50/40'
                        }`}
                      >
                        <div className="text-xs font-semibold text-slate-800">{n.tieu_de}</div>
                        <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.noi_dung}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 bg-gradient-to-b from-[#0C2B64] to-[#06173A] text-white flex flex-col z-10">
              <div className="p-4 border-b border-white/15 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/veyra-logo.jpg"
                    alt="VEYRA"
                    className="w-8 h-8 rounded-full object-cover ring-1 ring-white/30 bg-white"
                  />
                  <span className="font-extrabold tracking-wide">VEYRA</span>
                </div>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {visibleNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                          isActive
                            ? 'bg-[#0B3B8C] text-white border-l-4 border-[#F97316]'
                            : 'text-blue-100 hover:bg-white/10'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/15">
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-bold"
                >
                  Đăng xuất ({user?.ho_ten})
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-6 pb-20 lg:pb-6">{children}</main>
      </div>
    </div>
  );
}
