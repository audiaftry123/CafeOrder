import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Kanban,
  Table as TableIcon,
  Printer,
  CheckCircle2,
  Clock,
  Coffee,
  BellRing,
  Sparkles,
  DollarSign,
  ChevronRight,
  Eye,
  X,
  CreditCard,
  QrCode
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../../services/api.js';
import { Order, OrderStatus, PaymentStatus } from '../../types/index.js';
import { formatCurrency, formatDateTime, formatTimeOnly, getOrderStatusColor } from '../../utils/formatters.js';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedTableFilter, setSelectedTableFilter] = useState<string>('all');
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.getOrders();
      if (res.success && res.data) {
        setOrders(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, status);
      fetchOrders();
      if (selectedOrderForReceipt && selectedOrderForReceipt.id === orderId) {
        setSelectedOrderForReceipt((prev) => (prev ? { ...prev, orderStatus: status } : null));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePayment = async (orderId: string, paymentStatus: PaymentStatus) => {
    try {
      await api.updatePaymentStatus(orderId, paymentStatus);
      fetchOrders();
      if (selectedOrderForReceipt && selectedOrderForReceipt.id === orderId) {
        setSelectedOrderForReceipt((prev) => (prev ? { ...prev, paymentStatus } : null));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const kanbanColumns: { status: OrderStatus; label: string; icon: any; color: string }[] = [
    { status: 'Menunggu', label: 'Menunggu Konfirmasi', icon: Clock, color: 'border-amber-500/40 bg-amber-950/20' },
    { status: 'Dikonfirmasi', label: 'Dikonfirmasi Kasir', icon: CheckCircle2, color: 'border-sky-500/40 bg-sky-950/20' },
    { status: 'Diproses', label: 'Proses Dapur/Barista', icon: Coffee, color: 'border-indigo-500/40 bg-indigo-950/20' },
    { status: 'Siap', label: 'Siap Diambil/Diantar', icon: BellRing, color: 'border-amber-400/40 bg-amber-950/20' },
    { status: 'Selesai', label: 'Selesai', icon: Sparkles, color: 'border-emerald-500/40 bg-emerald-950/20' },
  ];

  // Filtered list
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.tableNumber.includes(searchQuery) ||
      (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = selectedStatusFilter === 'all' || o.orderStatus === selectedStatusFilter;
    const matchesTable = selectedTableFilter === 'all' || o.tableNumber === selectedTableFilter;

    return matchesSearch && matchesStatus && matchesTable;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">Manajemen Pesanan Masuk</h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Pantau alur pembuatan pesanan meja cafe secara real-time
          </p>
        </div>

        {/* View mode toggle (Kanban vs Table) */}
        <div className="flex items-center gap-2">
          <div className="bg-stone-900 p-1 rounded-xl border border-stone-800 flex items-center">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban'
                  ? 'bg-amber-600 text-stone-950 shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span>Kanban Board</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'table'
                  ? 'bg-amber-600 text-stone-950 shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span>Tabel Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col sm:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative flex-grow w-full sm:w-auto">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. order, meja, atau nama pemesan..."
            className="w-full pl-10 pr-4 py-2 bg-stone-800/90 text-stone-100 placeholder-stone-400 text-xs rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={selectedStatusFilter}
          onChange={(e) => setSelectedStatusFilter(e.target.value)}
          className="w-full sm:w-44 py-2 px-3 bg-stone-800/90 text-stone-200 text-xs rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
        >
          <option value="all">Semua Status</option>
          <option value="Menunggu">Menunggu</option>
          <option value="Dikonfirmasi">Dikonfirmasi</option>
          <option value="Diproses">Diproses</option>
          <option value="Siap">Siap</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start overflow-x-auto pb-6">
          {kanbanColumns.map((col) => {
            const columnOrders = filteredOrders.filter((o) => o.orderStatus === col.status);
            const Icon = col.icon;

            return (
              <div
                key={col.status}
                className={`rounded-2xl border ${col.color} p-3.5 flex flex-col max-h-[78vh] bg-stone-900/90`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-800/80 mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-amber-400" />
                    <h3 className="font-bold text-xs text-stone-200">{col.label}</h3>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-stone-800 text-amber-300 text-[11px] font-bold flex items-center justify-center font-mono">
                    {columnOrders.length}
                  </span>
                </div>

                {/* Column Order Cards */}
                <div className="space-y-3 overflow-y-auto flex-grow pr-1">
                  {columnOrders.length === 0 ? (
                    <div className="py-8 text-center text-stone-400 text-xs">
                      Tidak ada pesanan
                    </div>
                  ) : (
                    columnOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 rounded-xl bg-stone-800/90 hover:bg-stone-800 border border-stone-700/80 hover:border-amber-600/50 shadow-md space-y-2.5 transition-all text-xs"
                      >
                        {/* Top info */}
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-mono font-bold text-amber-300 text-xs block">
                              {ord.orderNumber}
                            </span>
                            <span className="text-[11px] text-stone-400">
                              {formatTimeOnly(ord.createdAt)}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-200 font-extrabold font-mono text-xs">
                            Meja {ord.tableNumber}
                          </span>
                        </div>

                        {/* Items list snippet */}
                        <div className="space-y-1 py-1.5 border-y border-stone-700/50">
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between items-center text-[11px]">
                              <span className="text-stone-200 truncate max-w-[140px]">
                                {it.quantity}x {it.menuName}
                              </span>
                              <span className="font-mono text-stone-400">
                                {formatCurrency(it.subtotal)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Total & Payment Badge */}
                        <div className="flex items-center justify-between pt-0.5">
                          <span className="font-mono font-extrabold text-amber-300 text-xs">
                            {formatCurrency(ord.total)}
                          </span>
                          <span
                            onClick={() => {
                              const nextPay =
                                ord.paymentStatus === 'Belum Bayar' ? 'Lunas' : 'Belum Bayar';
                              handleUpdatePayment(ord.id, nextPay);
                            }}
                            className={`cursor-pointer px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                              ord.paymentStatus === 'Lunas' || ord.paymentStatus === 'Sudah Bayar'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                                : 'bg-amber-950 text-amber-300 border-amber-700 hover:bg-emerald-950 hover:text-emerald-300'
                            }`}
                            title="Klik untuk ubah status bayar"
                          >
                            {ord.paymentStatus}
                          </span>
                        </div>

                        {/* Action Steppers */}
                        <div className="pt-1 flex items-center justify-between gap-1.5">
                          <button
                            onClick={() => setSelectedOrderForReceipt(ord)}
                            className="p-1.5 rounded-lg bg-stone-700/80 hover:bg-stone-700 text-stone-300 text-[11px] flex items-center gap-1"
                            title="Lihat Detail & Cetak Struk"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {ord.orderStatus === 'Menunggu' && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, 'Dikonfirmasi')}
                              className="flex-grow py-1.5 px-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-stone-950 font-bold text-[11px] transition-colors"
                            >
                              Konfirmasi
                            </button>
                          )}

                          {ord.orderStatus === 'Dikonfirmasi' && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, 'Diproses')}
                              className="flex-grow py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition-colors"
                            >
                              Proses Dapur
                            </button>
                          )}

                          {ord.orderStatus === 'Diproses' && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, 'Siap')}
                              className="flex-grow py-1.5 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-[11px] transition-colors"
                            >
                              Siap Saji
                            </button>
                          )}

                          {ord.orderStatus === 'Siap' && (
                            <button
                              onClick={() => handleUpdateStatus(ord.id, 'Selesai')}
                              className="flex-grow py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors"
                            >
                              Selesai
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-800 text-stone-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 px-3">No. Order</th>
                  <th className="pb-3 px-3">Meja</th>
                  <th className="pb-3 px-3">Waktu</th>
                  <th className="pb-3 px-3">Pemesan</th>
                  <th className="pb-3 px-3">Items</th>
                  <th className="pb-3 px-3">Total</th>
                  <th className="pb-3 px-3">Metode & Status Bayar</th>
                  <th className="pb-3 px-3">Status Pesanan</th>
                  <th className="pb-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/60">
                {filteredOrders.map((ord) => {
                  const statusStyle = getOrderStatusColor(ord.orderStatus);
                  return (
                    <tr key={ord.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-300">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-3 font-bold text-stone-200">Meja {ord.tableNumber}</td>
                      <td className="py-3 px-3 text-stone-400">{formatTimeOnly(ord.createdAt)}</td>
                      <td className="py-3 px-3 text-stone-300">{ord.customerName || '-'}</td>
                      <td className="py-3 px-3 text-stone-300 max-w-[200px] truncate">
                        {ord.items.map((i) => `${i.quantity}x ${i.menuName}`).join(', ')}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-stone-100">
                        {formatCurrency(ord.total)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[11px] text-stone-300">{ord.paymentMethod}</span>
                          <span
                            onClick={() => {
                              const nextPay =
                                ord.paymentStatus === 'Belum Bayar' ? 'Lunas' : 'Belum Bayar';
                              handleUpdatePayment(ord.id, nextPay);
                            }}
                            className={`cursor-pointer w-fit px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              ord.paymentStatus === 'Lunas' || ord.paymentStatus === 'Sudah Bayar'
                                ? 'bg-emerald-950 text-emerald-300'
                                : 'bg-amber-950 text-amber-300'
                            }`}
                          >
                            {ord.paymentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) => handleUpdateStatus(ord.id, e.target.value as OrderStatus)}
                          className={`py-1 px-2 rounded-lg text-xs font-bold border bg-stone-800 ${statusStyle.text} ${statusStyle.border}`}
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Dikonfirmasi">Dikonfirmasi</option>
                          <option value="Diproses">Diproses</option>
                          <option value="Siap">Siap</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedOrderForReceipt(ord)}
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                          title="Cetak Struk POS"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POS Thermal Receipt & Detail Modal */}
      {selectedOrderForReceipt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-sm w-full p-6 text-stone-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="font-serif font-bold text-base text-amber-100">Pratinjau Struk Kasir</h3>
              <button
                onClick={() => setSelectedOrderForReceipt(null)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Thermal Slip Styled Card */}
            <div className="bg-white text-stone-900 p-5 rounded-2xl font-mono text-xs shadow-inner space-y-3">
              <div className="text-center pb-2 border-b border-dashed border-stone-400">
                <h4 className="font-black text-sm uppercase tracking-wide">CAFEORDER ARTISAN</h4>
                <p className="text-[10px] text-stone-600">Jl. Boulevard Raya No. 42, Jakarta Selatan</p>
                <p className="text-[10px] text-stone-600">Telp: +62 812-3456-7890</p>
              </div>

              <div className="space-y-1 text-[11px] pb-2 border-b border-dashed border-stone-400">
                <div className="flex justify-between">
                  <span>No. Order:</span>
                  <span className="font-bold">{selectedOrderForReceipt.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Meja:</span>
                  <span className="font-bold">MEJA {selectedOrderForReceipt.tableNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waktu:</span>
                  <span>{formatDateTime(selectedOrderForReceipt.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir/Sistem:</span>
                  <span>QR Web POS</span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2 pb-2 border-b border-dashed border-stone-400">
                {selectedOrderForReceipt.items.map((it, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between font-bold">
                      <span>{it.menuName}</span>
                      <span>{formatCurrency(it.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-stone-600">
                      <span>
                        {it.quantity} x {formatCurrency(it.unitPrice + it.variantsPrice)}
                        {it.selectedVariants.size ? ` (${it.selectedVariants.size.name})` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(selectedOrderForReceipt.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>PB1 Resto (10%):</span>
                  <span>{formatCurrency(selectedOrderForReceipt.taxAmount)}</span>
                </div>
                <div className="flex justify-between font-black text-sm pt-1 border-t border-stone-400">
                  <span>TOTAL:</span>
                  <span>{formatCurrency(selectedOrderForReceipt.total)}</span>
                </div>
                <div className="flex justify-between text-[11px] pt-1">
                  <span>Metode Bayar:</span>
                  <span className="font-bold">{selectedOrderForReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Status Bayar:</span>
                  <span className="font-bold uppercase">{selectedOrderForReceipt.paymentStatus}</span>
                </div>
              </div>

              <div className="text-center pt-3 border-t border-dashed border-stone-400 text-[10px] text-stone-600 space-y-1">
                <p>Terima Kasih Atas Kunjungan Anda!</p>
                <p>Wi-Fi: CafeOrder_Guest_5G / Pass: ngopidulu_yuk</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Thermal POS</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
