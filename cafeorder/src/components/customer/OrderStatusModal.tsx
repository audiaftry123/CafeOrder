import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Clock, Utensils, Coffee, BellRing, RefreshCw, Printer, Sparkles, Check, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import { Order, OrderStatus } from '../../types/index.js';
import { api } from '../../services/api.js';
import { formatCurrency, formatDateTime, getOrderStatusColor } from '../../utils/formatters.js';

interface OrderStatusModalProps {
  orderId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

const statusSteps: { key: OrderStatus; label: string; desc: string; icon: any }[] = [
  { key: 'Menunggu', label: 'Pesanan Diterima', desc: 'Menunggu konfirmasi kasir/sistem', icon: Clock },
  { key: 'Dikonfirmasi', label: 'Dikonfirmasi', desc: 'Pesanan telah diverifikasi kasir', icon: CheckCircle2 },
  { key: 'Diproses', label: 'Sedang Disiapkan', desc: 'Barista & Dapur sedang membuat menu', icon: Coffee },
  { key: 'Siap', label: 'Siap Diambil / Diantar', desc: 'Pesanan siap disajikan ke meja', icon: BellRing },
  { key: 'Selesai', label: 'Pesanan Selesai', desc: 'Terima kasih telah berkunjung!', icon: Sparkles },
];

export const OrderStatusModal: React.FC<OrderStatusModalProps> = ({
  orderId,
  isOpen,
  onClose,
}) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrder = async (showLoading = true) => {
    if (!orderId) return;
    if (showLoading) setLoading(true);
    try {
      const res = await api.getOrderById(orderId);
      if (res.success && res.data) {
        setOrder(res.data);
        if (res.data.orderStatus === 'Siap' || res.data.orderStatus === 'Selesai') {
          try {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.6 },
            });
          } catch (e) {
            // ignore
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrder(true);
      // Auto poll every 4 seconds for live updates
      const interval = setInterval(() => {
        fetchOrder(false);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen, orderId]);

  if (!isOpen) return null;

  const currentStatus = order?.orderStatus || 'Menunggu';
  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'Menunggu': return 0;
      case 'Dikonfirmasi': return 1;
      case 'Diproses': return 2;
      case 'Siap': return 3;
      case 'Selesai': return 4;
      default: return 0;
    }
  };

  const currentStepIdx = getStepIndex(currentStatus);

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-[#E6E4DD] rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col text-[#2C1E12] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6E4DD] flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-[#2C1E12]">Status Pesanan Real-Time</h2>
              <p className="text-xs text-[#786C5E]">Pembaruan langsung dari barista & kasir</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsRefreshing(true);
                fetchOrder(false);
              }}
              className={`p-2 rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-all cursor-pointer ${
                isRefreshing ? 'animate-spin text-[#FF6321]' : ''
              }`}
              title="Perbarui Status"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-grow bg-white">
          {loading && !order ? (
            <div className="py-16 text-center text-[#786C5E] text-sm">Memuat status pesanan...</div>
          ) : !order ? (
            <div className="py-16 text-center text-rose-600 text-sm">Pesanan tidak ditemukan.</div>
          ) : (
            <>
              {/* Order Identity Card */}
              <div className="p-4 rounded-3xl bg-[#FAF8F5] border border-[#E6E4DD] flex items-center justify-between shadow-2xs">
                <div>
                  <span className="text-[11px] text-[#786C5E] uppercase font-bold tracking-wider block">
                    Nomor Pesanan
                  </span>
                  <h3 className="text-lg font-mono font-black text-[#2C1E12]">
                    {order.orderNumber}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#786C5E]">
                    <span>Meja <strong className="text-[#2C1E12]">{order.tableNumber}</strong></span>
                    <span>•</span>
                    <span>{formatDateTime(order.createdAt)}</span>
                  </div>
                </div>

                <div className="bg-white p-2 rounded-2xl border border-[#E6E4DD] shadow-2xs">
                  <QRCodeSVG value={order.orderNumber} size={64} level="M" />
                </div>
              </div>

              {/* Status Banner */}
              <div className="text-center p-4 rounded-3xl bg-[#F5F5F0] border border-[#E6E4DD]">
                <span className="text-xs text-[#786C5E] block mb-1 font-medium">Status Terkini:</span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FF6321] text-white font-black text-xs sm:text-sm uppercase tracking-wide shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  {order.orderStatus}
                </span>
                <p className="text-xs text-[#786C5E] mt-2">
                  {statusSteps[currentStepIdx]?.desc || 'Pesanan Anda sedang diproses oleh tim kami.'}
                </p>
              </div>

              {/* Status Stepper Timeline */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block">
                  Proses Pesanan
                </span>
                <div className="space-y-2.5">
                  {statusSteps.map((step, idx) => {
                    const isPassed = idx <= currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    const Icon = step.icon;

                    return (
                      <div
                        key={step.key}
                        className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 ${
                          isCurrent
                            ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
                            : isPassed
                            ? 'bg-emerald-50/70 border-emerald-200 text-[#2C1E12]'
                            : 'bg-[#FAF8F5] border-[#E6E4DD] text-[#786C5E] opacity-60'
                        }`}
                      >
                        {/* Step Indicator Circle */}
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                            isCurrent
                              ? 'bg-[#FF6321] text-white shadow-xs'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F5F5F0] text-[#786C5E] border border-[#E6E4DD]'
                          }`}
                        >
                          {isPassed && !isCurrent ? (
                            <Check className="w-4 h-4 stroke-[3]" />
                          ) : (
                            <Icon className="w-4 h-4" />
                          )}
                        </div>

                        {/* Step Details */}
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center justify-between">
                            <h4
                              className={`text-xs sm:text-sm font-bold ${
                                isCurrent ? 'text-white' : 'text-[#2C1E12]'
                              }`}
                            >
                              {step.label}
                            </h4>
                            {isCurrent && (
                              <span className="text-[10px] bg-[#FF6321] text-white px-2 py-0.5 rounded-full font-extrabold animate-pulse">
                                Berlangsung
                              </span>
                            )}
                          </div>
                          <p className={`text-[11px] truncate ${isCurrent ? 'text-[#BAB4A6]' : 'text-[#786C5E]'}`}>
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ordered Items Summary */}
              <div className="p-4 rounded-3xl bg-[#FAF8F5] border border-[#E6E4DD] space-y-2.5">
                <div className="flex justify-between items-center text-xs text-[#786C5E] font-bold uppercase tracking-wider pb-1 border-b border-[#E6E4DD]">
                  <span>Daftar Menu</span>
                  <span>{order.items.length} Menu</span>
                </div>
                <div className="space-y-2">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start text-xs">
                      <div>
                        <div className="font-bold text-[#2C1E12]">
                          {item.quantity}x {item.menuName}
                        </div>
                        {item.selectedVariants?.size && (
                          <span className="text-[10px] text-[#786C5E]">
                            Ukuran: {item.selectedVariants.size.name}
                          </span>
                        )}
                        {item.notes && (
                          <span className="text-[10px] text-[#786C5E] italic block">
                            Catatan: {item.notes}
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-[#2C1E12]">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-[#E6E4DD] text-xs space-y-1 text-[#786C5E]">
                  <div className="flex justify-between">
                    <span>Metode Pembayaran:</span>
                    <span className="font-bold text-[#2C1E12]">{order.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Pembayaran:</span>
                    <span
                      className={`font-bold ${
                        order.paymentStatus === 'Lunas' || order.paymentStatus === 'Sudah Bayar'
                          ? 'text-emerald-700'
                          : 'text-[#FF6321]'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#2C1E12] pt-1 border-t border-[#E6E4DD]">
                    <span>Total Pembayaran:</span>
                    <span className="font-mono text-[#FF6321] font-black">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#E6E4DD] flex items-center justify-between gap-3 flex-shrink-0 shadow-lg">
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="py-2.5 px-4 rounded-2xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#2C1E12] font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#FF6321]" />
            <span>Cetak Struk</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-6 rounded-2xl bg-[#FF6321] hover:bg-[#E55215] text-white font-extrabold text-xs transition-colors shadow-sm cursor-pointer"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
};
