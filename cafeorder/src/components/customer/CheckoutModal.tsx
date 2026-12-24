import React, { useState, useRef } from 'react';
import { X, QrCode, CreditCard, Banknote, Building2, CheckCircle2, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';
import { api } from '../../services/api.js';
import { PaymentMethod, Order } from '../../types/index.js';
import { formatCurrency } from '../../utils/formatters.js';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
}) => {
  const { items, tableNumber, subtotal, taxAmount, total, clearCart, setActiveOrderId, addCustomerOrderHistory } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [generalNotes, setGeneralNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const paymentOptions: { id: PaymentMethod; label: string; desc: string; icon: any }[] = [
    {
      id: 'QRIS',
      label: 'QRIS Instant Pay',
      desc: 'Scan dari GoPay, OVO, ShopeePay, Dana, BCA Mobile',
      icon: QrCode,
    },
    {
      id: 'Tunai di Kasir',
      label: 'Bayar Tunai di Kasir',
      desc: 'Lakukan pembayaran tunai ke meja kasir setelah memesan',
      icon: Banknote,
    },
    {
      id: 'Transfer Bank',
      label: 'Transfer Bank / VA',
      desc: 'BCA / Mandiri Virtual Account',
      icon: Building2,
    },
  ];

  const handleConfirmOrder = async () => {
    if (submitting.current) return;
    if (!tableNumber) { setErrorMessage('Pilih meja terlebih dahulu.'); return; }
    if (items.length === 0) {
      setErrorMessage('Keranjang belanja kosong.');
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await api.createOrder({
        tableNumber,
        customerName: customerName.trim() || `Tamu Meja ${tableNumber}`,
        items,
        paymentMethod,
        notes: generalNotes,
      });

      if (res.success && res.data) {
        const createdOrder = res.data;
        clearCart();
        setActiveOrderId(createdOrder.id);
        addCustomerOrderHistory(createdOrder.id);
        onOrderSuccess(createdOrder);
        onClose();
      } else {
        setErrorMessage(res.message || 'Gagal mengirim pesanan. Silakan coba lagi.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan koneksi server.');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-[#E6E4DD] rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col text-[#2C1E12] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6E4DD] flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] text-[#FF6321]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-[#2C1E12]">Konfirmasi Pesanan</h2>
              <p className="text-xs text-[#786C5E]">Pastikan detail nomor meja dan menu sudah tepat</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-grow text-xs sm:text-sm bg-white">
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Table Indicator & Customer Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD]">
              <span className="text-[11px] text-[#786C5E] font-bold uppercase tracking-wider block">
                Nomor Meja
              </span>
              <div className="flex items-center gap-2 mt-1">
                <QrCode className="w-5 h-5 text-[#FF6321]" />
                <span className="text-xl font-black text-[#2C1E12] font-mono">
                  Meja {tableNumber}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD]">
              <label className="text-[11px] text-[#786C5E] font-bold uppercase tracking-wider block mb-1">
                Nama Pemesan (Opsional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Budi"
                className="w-full py-2 px-3 bg-white rounded-xl border border-[#E6E4DD] text-[#2C1E12] placeholder-[#786C5E] text-xs focus:outline-none focus:border-[#FF6321]"
              />
            </div>
          </div>

          {/* Items Preview */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6E4DD] space-y-2">
            <span className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block">
              Ringkasan Menu ({items.length} item)
            </span>
            <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs py-1 border-b border-[#E6E4DD] last:border-none">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-[#EAE7DF] text-[#2C1E12] font-mono flex items-center justify-center text-[11px] font-bold">
                      {item.quantity}x
                    </span>
                    <span className="text-[#2C1E12] font-medium truncate max-w-[180px] sm:max-w-[220px]">
                      {item.menuName}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[#2C1E12]">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-2.5">
              Pilih Metode Pembayaran <span className="text-[#FF6321]">*</span>
            </label>
            <div className="space-y-2">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
                        : 'bg-[#F5F5F0] hover:bg-[#EAE7DF] border-[#E6E4DD] text-[#2C1E12]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2.5 rounded-xl border ${
                          isSelected
                            ? 'bg-[#FF6321] text-white border-[#FF6321]'
                            : 'bg-white text-[#786C5E] border-[#E6E4DD]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`font-bold text-xs sm:text-sm ${isSelected ? 'text-white' : 'text-[#2C1E12]'}`}>{opt.label}</div>
                        <div className={`text-[11px] ${isSelected ? 'text-[#BAB4A6]' : 'text-[#786C5E]'}`}>{opt.desc}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-[#FF6321] flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* General Notes for Order */}
          <div>
            <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-1.5">
              Catatan Keseluruhan Pesanan
            </label>
            <input
              type="text"
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              placeholder="Contoh: Antar bersamaan, minta sedotan ramah lingkungan..."
              className="w-full p-3 bg-[#F5F5F0] rounded-2xl border border-[#E6E4DD] text-[#2C1E12] placeholder-[#786C5E] text-xs focus:outline-none focus:border-[#FF6321] transition-all"
            />
          </div>

          {/* Total Breakdown */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6E4DD] space-y-1.5 text-xs text-[#786C5E]">
            <div className="flex justify-between">
              <span>Subtotal Menu</span>
              <span className="font-mono text-[#2C1E12] font-semibold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pajak Restoran PB1 (10%)</span>
              <span className="font-mono text-[#2C1E12] font-semibold">{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-sm sm:text-base font-bold text-[#2C1E12] pt-2 border-t border-[#E6E4DD]">
              <span>Total Akhir</span>
              <span className="font-mono text-[#FF6321] font-black">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#E6E4DD] flex items-center gap-3 flex-shrink-0 shadow-lg">
          <button
            type="button"
            onClick={onClose}
            className="w-1/3 py-3 rounded-2xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] font-bold text-xs transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting || items.length === 0}
            onClick={handleConfirmOrder}
            className="w-2/3 py-3.5 rounded-2xl bg-[#FF6321] hover:bg-[#E55215] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#FF6321]/25 transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Mengirim Pesanan...</span>
            ) : (
              <>
                <span>Konfirmasi & Kirim Pesanan</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
