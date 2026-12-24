import React, { useState, useEffect } from 'react';
import { X, Clock, ChevronRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';
import { api } from '../../services/api.js';
import { Order } from '../../types/index.js';
import { formatCurrency, formatDateTime, getOrderStatusColor } from '../../utils/formatters.js';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOrder: (orderId: string) => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  isOpen,
  onClose,
  onSelectOrder,
}) => {
  const { customerOrderHistory } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && customerOrderHistory.length > 0) {
      setLoading(true);
      Promise.all(
        customerOrderHistory.map((id) =>
          api.getOrderById(id).then((res) => (res.success ? res.data : null))
        )
      )
        .then((results) => {
          setOrders(results.filter((o): o is Order => o !== null));
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, customerOrderHistory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-[#E6E4DD] rounded-3xl max-w-md w-full max-h-[85vh] flex flex-col text-[#2C1E12] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E6E4DD] flex items-center justify-between bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] text-[#FF6321]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-[#2C1E12]">Riwayat Pesanan Saya</h2>
              <p className="text-xs text-[#786C5E]">Daftar transaksi yang dibuat pada sesi ini</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-grow bg-[#FAF8F5]">
          {loading ? (
            <div className="py-12 text-center text-[#786C5E] text-xs">Memuat riwayat...</div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-[#786C5E] space-y-2">
              <ShoppingBag className="w-8 h-8 text-[#BAB4A6] mx-auto" />
              <p className="text-xs">Belum ada riwayat pesanan.</p>
            </div>
          ) : (
            orders.map((order) => {
              const statusStyle = getOrderStatusColor(order.orderStatus);
              return (
                <div
                  key={order.id}
                  onClick={() => {
                    onSelectOrder(order.id);
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-white hover:bg-[#FAF8F5] border border-[#E6E4DD] hover:border-[#D5D1C8] cursor-pointer transition-all flex items-center justify-between group shadow-2xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-[#2C1E12]">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F5F5F0] font-bold text-[#786C5E] border border-[#E6E4DD]">
                        Meja {order.tableNumber}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#786C5E] mt-1">
                      {formatDateTime(order.createdAt)} • {order.items.length} Menu
                    </div>
                    <div className="text-xs font-mono font-black text-[#FF6321] mt-1">
                      {formatCurrency(order.total)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                      {order.orderStatus}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#BAB4A6] group-hover:text-[#FF6321] transition-colors" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
