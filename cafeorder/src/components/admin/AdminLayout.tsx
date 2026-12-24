import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Coffee,
  Boxes,
  QrCode,
  TrendingUp,
  Brain,
  Settings,
  LogOut,
  FolderTree,
  Bell,
  Menu as MenuIcon,
  X,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  User as UserIcon,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';

export type AdminTab =
  | 'dashboard'
  | 'orders'
  | 'menu'
  | 'categories'
  | 'ingredients'
  | 'tables'
  | 'reports'
  | 'ml-forecast'
  | 'settings'
  | 'promos'
  | 'profile';

interface AdminLayoutProps {
  currentTab: AdminTab;
  setCurrentTab: (tab: AdminTab) => void;
  onSwitchToCustomer: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  setCurrentTab,
  onSwitchToCustomer,
  children,
}) => {
  const { user, logout, isAdmin } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  // Poll for pending orders count every 5 seconds
  useEffect(() => {
    const checkPending = () => {
      api.getOrders({ status: 'Menunggu' }).then((res) => {
        if (res.success && res.data) {
          setPendingOrdersCount(res.data.length);
        }
      }).catch(() => {});
    };
    checkPending();
    const interval = setInterval(checkPending, 5000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'orders' as AdminTab,
      label: 'Pesanan Masuk',
      icon: ClipboardList,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { id: 'menu' as AdminTab, label: 'Manajemen Menu', icon: Coffee },
    { id: 'categories' as AdminTab, label: 'Kategori Menu', icon: FolderTree },
    { id: 'ingredients' as AdminTab, label: 'Bahan Baku & Resep', icon: Boxes },
    { id: 'tables' as AdminTab, label: 'Meja & QR Code', icon: QrCode },
    { id: 'reports' as AdminTab, label: 'Laporan Penjualan', icon: TrendingUp },
    ...(isAdmin ? [{ id: 'promos' as AdminTab, label: 'Banner Promo', icon: Megaphone }] : []),
    { id: 'ml-forecast' as AdminTab, label: 'Prediksi ML & AI', icon: Brain, isPro: true },
    { id: 'settings' as AdminTab, label: 'Pengaturan Cafe', icon: Settings },
  ].filter(item => isAdmin || item.id === 'orders');

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-stone-900 border-r border-stone-800 flex-shrink-0">
        {/* Brand Header */}
        <div className="p-5 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-stone-950 font-black shadow-inner">
              <Coffee className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-base text-amber-100 tracking-wide">CafeOrder</h1>
              <p className="text-[11px] text-stone-400 font-medium">Portal Staff & Admin</p>
            </div>
          </div>
        </div>

        {/* User Profile Card in Sidebar */}
        <div className="p-4 mx-3 my-3 rounded-2xl bg-stone-800/60 border border-stone-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center justify-center">
              {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            </div>
            <div>
              <div className="text-xs font-bold text-stone-200 truncate max-w-[100px]">
                {user?.name || 'Staff User'}
              </div>
              <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-800">
                {user?.role === 'admin' ? 'Administrator' : 'Kasir'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentTab('profile')}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-amber-950 hover:text-amber-400 text-stone-400 transition-colors"
              title="Profil & Keamanan"
            >
              <UserIcon className="w-4 h-4" />
            </button>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-rose-950 hover:text-rose-400 text-stone-400 transition-colors"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-grow p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                  isActive
                    ? 'bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/20'
                    : 'text-stone-300 hover:bg-stone-800/80 hover:text-amber-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-stone-950' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold animate-pulse">
                      {item.badge}
                    </span>
                  )}
                  {item.isPro && !isActive && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-indigo-950 border border-indigo-700 text-indigo-300">
                      ML AI
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Switch to Customer QR View */}
        <div className="p-3 border-t border-stone-800">
          <button
            onClick={onSwitchToCustomer}
            className="w-full py-2.5 px-3 rounded-xl bg-stone-800/80 hover:bg-amber-950/40 hover:border-amber-700/50 border border-stone-700 text-stone-300 hover:text-amber-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Lihat Menu Pelanggan</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header Bar */}
      <header className="md:hidden p-2.5 xs:p-3 sm:p-4 bg-stone-900 border-b border-stone-800 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2 xs:gap-2.5 min-w-0">
          <div className="w-7 xs:w-8 h-7 xs:h-8 rounded-lg bg-amber-600 flex items-center justify-center text-stone-950 font-bold flex-shrink-0">
            <Coffee className="w-3.5 xs:w-4 h-3.5 xs:h-4" />
          </div>
          <span className="font-serif font-bold text-sm xs:text-base text-amber-100 truncate">CafeOrder Admin</span>
        </div>

        <div className="flex items-center gap-1.5 xs:gap-2">
          {pendingOrdersCount > 0 && (
            <button
              onClick={() => setCurrentTab('orders')}
              className="px-2 xs:px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] xs:text-xs font-bold flex items-center gap-1 whitespace-nowrap"
            >
              <Bell className="w-3 h-3" />
              <span>{pendingOrdersCount}</span>
            </button>
          )}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-stone-800 text-stone-300"
          >
            {isMobileMenuOpen ? <X className="w-4 xs:w-5 h-4 xs:h-5" /> : <MenuIcon className="w-4 xs:w-5 h-4 xs:h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-stone-900 border-b border-stone-800 p-2.5 xs:p-3 space-y-1 xs:space-y-1.5 z-40">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full p-2 xs:p-2.5 rounded-lg xs:rounded-xl text-xs xs:text-sm font-semibold flex items-center justify-between ${
                  isActive ? 'bg-amber-600 text-stone-950 font-bold' : 'text-stone-300'
                }`}
              >
                <div className="flex items-center gap-2 xs:gap-2.5 min-w-0">
                  <Icon className="w-3.5 xs:w-4 h-3.5 xs:h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 xs:px-2 py-0.5 rounded-full bg-rose-600 text-white text-[8px] xs:text-[10px] font-bold flex-shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          <div className="pt-1.5 xs:pt-2 border-t border-stone-800 flex flex-col xs:flex-row gap-1.5 xs:gap-2">
            <button
              onClick={onSwitchToCustomer}
              className="flex-1 py-2 px-2.5 xs:px-3 rounded-lg bg-stone-800 text-xs xs:text-sm text-stone-300 flex items-center gap-1 justify-center"
            >
              <ExternalLink className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
              <span>Menu Pelanggan</span>
            </button>
            <button
              onClick={() => { setCurrentTab('profile'); setIsMobileMenuOpen(false); }}
              className="py-2 px-2.5 xs:px-3 rounded-lg bg-stone-800 text-amber-300 text-xs xs:text-sm font-semibold flex items-center justify-center gap-1"
            >
              <UserIcon className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
              Profil
            </button>
            <button
              onClick={logout}
              className="py-2 px-2.5 xs:px-3 rounded-lg bg-rose-950 text-rose-300 text-xs xs:text-sm font-semibold flex items-center justify-center gap-1"
            >
              <LogOut className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-grow p-3 xs:p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};
