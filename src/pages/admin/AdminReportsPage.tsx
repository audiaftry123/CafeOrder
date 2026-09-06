import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  ShoppingBag,
  CreditCard,
  Percent,
  FileSpreadsheet,
  PieChart as PieChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { api } from '../../services/api.js';
import { Order } from '../../types/index.js';
import { formatCurrency, formatDateTime } from '../../utils/formatters.js';

export const AdminReportsPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [dateFilter, setDateFilter] = useState<'today' | '7days' | '30days' | 'all'>('7days');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getOrders().then((res) => {
      if (res.success && res.data) {
        setOrders(res.data);
      }
      setLoading(false);
    });
  }, []);

  // Filter completed / valid orders
  const validOrders = orders.filter((o) => o.orderStatus !== 'Dibatalkan');

  // Metrics
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const totalSubtotal = validOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalTax = validOrders.reduce((sum, o) => sum + o.taxAmount, 0);
  const totalOrdersCount = validOrders.length;
  const averageOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

  // Payment Breakdown
  const paymentDataMap: Record<string, number> = {};
  validOrders.forEach((o) => {
    paymentDataMap[o.paymentMethod] = (paymentDataMap[o.paymentMethod] || 0) + o.total;
  });
  const paymentChartData = Object.entries(paymentDataMap).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#f59e0b', '#10b981', '#6366f1', '#ec4899'];

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Order Number', 'Table', 'Date', 'Customer', 'Items', 'Total', 'Payment Method', 'Payment Status', 'Order Status'];
    const rows = validOrders.map((o) => [
      o.orderNumber,
      `Meja ${o.tableNumber}`,
      formatDateTime(o.createdAt),
      o.customerName || 'Tamu',
      o.items.map((i) => `${i.quantity}x ${i.menuName}`).join('; '),
      o.total,
      o.paymentMethod,
      o.paymentStatus,
      o.orderStatus,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Penjualan_CafeOrder_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">Laporan & Analitik Keuangan</h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Rekap omzet, pajak restoran, serta metode pembayaran pelanggan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center gap-2 border border-stone-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Total Omzet Kotor
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-mono font-extrabold text-emerald-400 mt-2 truncate">
            {formatCurrency(totalRevenue)}
          </h3>
          <span className="text-[11px] text-stone-400 mt-1 block">Termasuk PB1 10%</span>
        </div>

        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Total Transaksi
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-mono font-extrabold text-amber-200 mt-2">
            {totalOrdersCount}
          </h3>
          <span className="text-[11px] text-stone-400 mt-1 block">Pesanan terdaftar</span>
        </div>

        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Rata-rata Order (AOV)
            </span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-mono font-extrabold text-sky-300 mt-2 truncate">
            {formatCurrency(averageOrderValue)}
          </h3>
          <span className="text-[11px] text-stone-400 mt-1 block">Nilai per tiket meja</span>
        </div>

        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Pajak Restoran (PB1)
            </span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-mono font-extrabold text-purple-300 mt-2 truncate">
            {formatCurrency(totalTax)}
          </h3>
          <span className="text-[11px] text-stone-400 mt-1 block">Setoran kas pajak 10%</span>
        </div>
      </div>

      {/* Payment Channel Breakdown Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <h3 className="font-serif font-bold text-base text-amber-100 mb-1">
            Riwayat Transaksi Penjualan
          </h3>
          <p className="text-xs text-stone-400 mb-4">
            Catatan rinci tiap transaksi yang masuk dari QR Code meja
          </p>

          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-stone-900">
                <tr className="border-b border-stone-800 text-stone-400 font-bold uppercase tracking-wider">
                  <th className="pb-2 px-2">No. Order</th>
                  <th className="pb-2 px-2">Waktu</th>
                  <th className="pb-2 px-2">Meja</th>
                  <th className="pb-2 px-2">Metode</th>
                  <th className="pb-2 px-2 text-right">Nilai Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/60">
                {validOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="py-2.5 px-2 font-mono text-amber-300 font-bold">
                      {o.orderNumber}
                    </td>
                    <td className="py-2.5 px-2 text-stone-400">{formatDateTime(o.createdAt)}</td>
                    <td className="py-2.5 px-2 font-bold text-stone-200">Meja {o.tableNumber}</td>
                    <td className="py-2.5 px-2 text-stone-300">{o.paymentMethod}</td>
                    <td className="py-2.5 px-2 text-right font-mono font-extrabold text-stone-100">
                      {formatCurrency(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Methods Donut */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex flex-col">
          <h3 className="font-serif font-bold text-base text-amber-100 mb-1">
            Distribusi Metode Pembayaran
          </h3>
          <p className="text-xs text-stone-400 mb-4">Proporsi perolehan omzet per kanal</p>

          <div className="h-56 w-full flex-grow">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', borderColor: '#44403c', borderRadius: '0.75rem', color: '#f5f5f4' }}
                  formatter={(val: any) => formatCurrency(val)}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
