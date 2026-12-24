import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Coffee,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  RefreshCw,
  ChevronRight,
  CheckCircle2,
  Bell
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import { api } from '../../services/api.js';
import { DashboardStats, OrderStatus } from '../../types/index.js';
import { formatCurrency, formatTimeOnly, getOrderStatusColor } from '../../utils/formatters.js';

interface AdminDashboardPageProps {
  onNavigateTab: (tab: any) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await api.getDashboardStats();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, nextStatus);
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !stats) {
    return (
      <div className="py-24 text-center text-stone-400">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-500 mb-2" />
        <p className="text-sm">Memuat ringkasan data dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Welcome & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">Ringkasan Operasional Cafe</h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Metrik live penjualan, pesanan aktif, dan ketersediaan stok menu
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsRefreshing(true);
              fetchStats();
            }}
            className={`p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isRefreshing ? 'text-amber-400' : ''
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Perbarui Data</span>
          </button>
        </div>
      </div>

      {/* Low Stock Warning Alert Banner (if any) */}
      {stats && stats.lowStockIngredientsCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/60 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-amber-200">
                Peringatan: {stats.lowStockIngredientsCount} Bahan Baku Mencapai Batas Minimum!
              </h4>
              <p className="text-xs text-stone-400">
                Segera lakukan restock agar menu yang bersangkutan tidak otomatis menjadi habis.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('ingredients')}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-extrabold flex-shrink-0 transition-colors"
          >
            Cek Bahan Baku
          </button>
        </div>
      )}

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Pendapatan Hari Ini */}
        <div className="p-4 sm:p-5 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Pendapatan Hari Ini
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-lg sm:text-2xl font-mono font-extrabold text-emerald-400 truncate">
              {formatCurrency(stats?.todayRevenue || 0)}
            </h3>
            <span className="text-[11px] text-stone-400 mt-1 block">
              Dari {stats?.todayOrdersCount || 0} transaksi berhasil
            </span>
          </div>
        </div>

        {/* Total Pesanan Hari Ini */}
        <div className="p-4 sm:p-5 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Total Pesanan
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-lg sm:text-2xl font-mono font-extrabold text-amber-200">
              {stats?.todayOrdersCount || 0}
            </h3>
            <span className="text-[11px] text-stone-400 mt-1 block">Tiket pemesanan masuk</span>
          </div>
        </div>

        {/* Pesanan Aktif / Sedang Diproses */}
        <div className="p-4 sm:p-5 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Pesanan Aktif
            </span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-lg sm:text-2xl font-mono font-extrabold text-sky-400">
              {stats?.activeOrdersCount || 0}
            </h3>
            <span className="text-[11px] text-stone-400 mt-1 block">Menunggu / Sedang disiapkan</span>
          </div>
        </div>

        {/* Ketersediaan Menu */}
        <div className="p-4 sm:p-5 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Menu Tersedia
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Coffee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-lg sm:text-2xl font-mono font-extrabold text-stone-100">
              {stats?.availableMenusCount || 0}{' '}
              <span className="text-sm font-normal text-stone-500">/ {stats?.totalMenusCount || 0}</span>
            </h3>
            <span className="text-[11px] text-emerald-400 mt-1 block">Siap dipesan di menu QR</span>
          </div>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hourly Orders & Sales Volume Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-amber-100">
                Aktivitas Pesanan Berdasarkan Jam (Hari Ini)
              </h3>
              <p className="text-xs text-stone-400">Distribusi pesanan dari jam 07:00 hingga 22:00</p>
            </div>
          </div>

          <div className="h-64 w-full flex-grow">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.hourlySales || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#292524" />
                <XAxis dataKey="hour" stroke="#78716c" fontSize={11} />
                <YAxis stroke="#78716c" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderColor: '#44403c', borderRadius: '0.75rem', color: '#f5f5f4' }}
                  formatter={(val: any, name: any) => [
                    name === 'orders' ? `${val} Pesanan` : formatCurrency(val),
                    name === 'orders' ? 'Jumlah Pesanan' : 'Estimasi Nilai',
                  ]}
                />
                <Bar dataKey="orders" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 Best Selling Menus */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-amber-100 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-rose-500" />
                <span>Menu Terlaris</span>
              </h3>
              <p className="text-xs text-stone-400">Paling banyak dipesan pelanggan</p>
            </div>
            <button
              onClick={() => onNavigateTab('reports')}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center"
            >
              <span>Laporan</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 flex-grow overflow-y-auto">
            {stats?.topSellingMenus.map((menu, idx) => (
              <div
                key={menu.menuId}
                className="p-2.5 rounded-xl bg-stone-800/50 hover:bg-stone-800 border border-stone-800 flex items-center gap-3 transition-colors"
              >
                <span className="w-6 text-center font-bold text-xs font-mono text-amber-400">
                  #{idx + 1}
                </span>

                <img
                  src={menu.image}
                  alt={menu.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover bg-stone-950 flex-shrink-0"
                />

                <div className="flex-grow min-w-0">
                  <h4 className="font-bold text-xs text-stone-100 truncate">{menu.name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-stone-400 mt-0.5">
                    <span>{menu.categoryName}</span>
                    <span>•</span>
                    <span className="text-amber-300 font-semibold">{menu.totalSold} porsi terjual</span>
                  </div>
                </div>

                <span className="font-mono text-xs font-bold text-stone-300 flex-shrink-0">
                  {formatCurrency(menu.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Incoming Orders Feed */}
      <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif font-bold text-base text-amber-100 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              <span>Antrean Pesanan Terkini</span>
            </h3>
            <p className="text-xs text-stone-400">Pesanan terbaru yang masuk dari meja cafe</p>
          </div>

          <button
            onClick={() => onNavigateTab('orders')}
            className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold flex items-center gap-1"
          >
            <span>Buka Kanban Pesanan</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-stone-400 font-bold uppercase tracking-wider">
                <th className="pb-3 px-3">No. Pesanan</th>
                <th className="pb-3 px-3">Meja</th>
                <th className="pb-3 px-3">Waktu</th>
                <th className="pb-3 px-3">Menu Dipesan</th>
                <th className="pb-3 px-3">Total</th>
                <th className="pb-3 px-3">Pembayaran</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60">
              {stats?.recentOrders.slice(0, 6).map((order) => {
                const statusStyle = getOrderStatusColor(order.orderStatus);
                return (
                  <tr key={order.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-amber-300">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-3 font-bold text-stone-200">
                      Meja {order.tableNumber}
                    </td>
                    <td className="py-3 px-3 text-stone-400">
                      {formatTimeOnly(order.createdAt)}
                    </td>
                    <td className="py-3 px-3 max-w-[200px] truncate text-stone-300">
                      {order.items.map((i) => `${i.quantity}x ${i.menuName}`).join(', ')}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-stone-200">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          order.paymentStatus === 'Lunas' || order.paymentStatus === 'Sudah Bayar'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {order.orderStatus === 'Menunggu' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Dikonfirmasi')}
                          className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-stone-950 font-bold text-[11px]"
                        >
                          Konfirmasi
                        </button>
                      )}
                      {order.orderStatus === 'Dikonfirmasi' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Diproses')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px]"
                        >
                          Proses Dapur
                        </button>
                      )}
                      {order.orderStatus === 'Diproses' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Siap')}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[11px]"
                        >
                          Siap Diantar
                        </button>
                      )}
                      {order.orderStatus === 'Siap' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Selesai')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                        >
                          Selesai
                        </button>
                      )}
                      {order.orderStatus === 'Selesai' && (
                        <span className="text-[11px] text-stone-400 font-semibold">Tuntas</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
