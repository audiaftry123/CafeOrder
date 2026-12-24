import React, { useState } from 'react';
import { ShoppingBag, Coffee, QrCode, Wifi, Clock, Shield, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';

interface CustomerNavbarProps {
  onOpenTablePicker: () => void;
  onOpenCart?: () => void;
  onOpenOrderHistory: () => void;
  onOpenAdminPortal: () => void;
  onViewActiveOrder?: () => void;
  hasActiveOrder?: boolean;
}

export const CustomerNavbar: React.FC<CustomerNavbarProps> = ({
  onOpenTablePicker,
  onOpenCart,
  onOpenOrderHistory,
  onOpenAdminPortal,
  onViewActiveOrder,
  hasActiveOrder,
}) => {
  const { tableNumber, totalItemsCount, setIsCartOpen, activeOrderId } = useCart();
  const [showWifiModal, setShowWifiModal] = useState(false);

  const handleCartClick = () => {
    if (onOpenCart) {
      onOpenCart();
    } else {
      setIsCartOpen(true);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md text-[#2C1E12] border-b border-[#E6E4DD] shadow-xs">
      <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-2 xs:py-3 flex items-center justify-between gap-2 xs:gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2 xs:gap-3 min-w-0">
          <div className="w-8 xs:w-10 h-8 xs:h-10 rounded-2xl bg-[#2C1E12] text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Coffee className="w-4 xs:w-5 h-4 xs:h-5 text-[#FF6321]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm xs:text-base sm:text-xl tracking-tight text-[#2C1E12]">CafeOrder</span>
              <span className="text-[8px] xs:text-[10px] uppercase font-bold tracking-wider px-1.5 xs:px-2 py-0.5 rounded-full bg-[#FF6321]/10 text-[#FF6321] border border-[#FF6321]/20 whitespace-nowrap">
                QR Order
              </span>
            </div>
            <p className="text-[10px] xs:text-xs text-[#786C5E] hidden sm:block">Artisan Roastery & Digital Cafe</p>
          </div>
        </div>

        {/* Right Action Controls: Table Badge, Wifi, Active Order, History, Cart, Admin */}
        <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 flex-wrap justify-end">
          {/* Table Switcher Badge */}
          <button
            onClick={onOpenTablePicker}
            className="hidden xs:flex items-center gap-1 xs:gap-1.5 px-2 xs:px-3 py-1.5 rounded-lg xs:rounded-xl bg-[#F3EFEA] hover:bg-[#EAE4DC] border border-[#E6E4DD] text-[#2C1E12] text-[10px] xs:text-xs font-semibold transition-all shadow-2xs group cursor-pointer"
            title="Ubah / Simulasikan Meja QR"
          >
            <QrCode className="w-3 xs:w-3.5 h-3 xs:h-3.5 text-[#FF6321] group-hover:scale-110 transition-transform" />
            <span>Meja <strong className="text-[#2C1E12] font-mono text-xs">{tableNumber}</strong></span>
          </button>

          {/* Wi-Fi Info Modal Trigger - Hidden on small */}
          <button
            onClick={() => setShowWifiModal(true)}
            className="hidden sm:flex p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-[#F3EFEA] hover:bg-[#EAE4DC] border border-[#E6E4DD] text-[#786C5E] hover:text-[#2C1E12] transition-colors text-xs flex items-center gap-1 cursor-pointer"
            title="Informasi Wi-Fi Meja"
          >
            <Wifi className="w-3.5 xs:w-4 h-3.5 xs:h-4 text-emerald-600" />
            <span className="font-medium hidden sm:inline">Wi-Fi</span>
          </button>

          {/* Active Order Tracker Button */}
          {(hasActiveOrder || activeOrderId) && (
            <button
              onClick={onViewActiveOrder}
              className="relative flex items-center gap-1 xs:gap-1.5 px-2 xs:px-3 py-1.5 rounded-lg xs:rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] xs:text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            >
              <span className="w-1.5 xs:w-2 h-1.5 xs:h-2 rounded-full bg-emerald-500 animate-ping" />
              <Clock className="w-3 xs:w-3.5 h-3 xs:h-3.5 text-emerald-700" />
              <span className="hidden md:inline">Status</span>
            </button>
          )}

          {/* Order History Button */}
          <button
            onClick={onOpenOrderHistory}
            className="p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-[#F3EFEA] hover:bg-[#EAE4DC] border border-[#E6E4DD] text-[#786C5E] hover:text-[#2C1E12] transition-colors text-xs flex items-center justify-center cursor-pointer"
            title="Riwayat Pesanan Saya"
          >
            <Clock className="w-3.5 xs:w-4 h-3.5 xs:h-4" />
          </button>

          {/* Cart Trigger Button */}
          <button
            onClick={handleCartClick}
            className="relative flex items-center justify-center p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-[#FF6321] hover:bg-[#E55215] text-white font-bold transition-all shadow-md shadow-[#FF6321]/25 active:scale-95 cursor-pointer"
            title="Buka Keranjang Pesanan"
          >
            <ShoppingBag className="w-4 xs:w-5 h-4 xs:h-5" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1 -right-1 xs:-top-1.5 xs:-right-1.5 bg-[#2C1E12] text-white text-[8px] xs:text-[10px] font-extrabold w-4 xs:w-5 h-4 xs:h-5 rounded-full flex items-center justify-center shadow-md border-2 border-white animate-bounce">
                {totalItemsCount}
              </span>
            )}
          </button>

          {/* Staff / Admin Portal Switch */}
          <button
            onClick={onOpenAdminPortal}
            className="p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-[#F3EFEA] hover:bg-[#EAE4DC] border border-[#E6E4DD] text-[#786C5E] hover:text-[#2C1E12] text-xs transition-all flex items-center gap-1 cursor-pointer"
            title="Portal Staff & Admin"
          >
            <Shield className="w-3.5 xs:w-4 h-3.5 xs:h-4 text-[#FF6321]" />
            <span className="hidden lg:inline font-semibold">Staff</span>
          </button>
        </div>
      </div>

      {/* Wi-Fi Details Modal */}
      {showWifiModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 xs:p-4">
          <div className="bg-white border border-[#E6E4DD] rounded-2xl xs:rounded-3xl p-4 xs:p-6 max-w-sm w-full text-[#2C1E12] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 xs:p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl flex-shrink-0">
                <Wifi className="w-5 xs:w-6 h-5 xs:h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif font-bold text-base xs:text-lg text-[#2C1E12]">Wi-Fi Meja {tableNumber}</h3>
                <p className="text-xs text-[#786C5E]">Koneksi Internet Kecepatan Tinggi</p>
              </div>
            </div>
            <div className="space-y-2 xs:space-y-3 bg-[#F5F5F0] p-3 xs:p-4 rounded-2xl border border-[#E6E4DD] text-xs xs:text-sm">
              <div className="flex justify-between items-start xs:items-center gap-2">
                <span className="text-[#786C5E] flex-shrink-0">SSID Network:</span>
                <span className="font-mono font-bold text-[#2C1E12] text-right break-words">CafeOrder_Guest_5G</span>
              </div>
              <div className="flex justify-between items-start xs:items-center gap-2">
                <span className="text-[#786C5E] flex-shrink-0">Password:</span>
                <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200 text-right break-words">
                  ngopidulu_yuk
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowWifiModal(false)}
              className="mt-4 xs:mt-5 w-full py-2 xs:py-2.5 rounded-xl bg-[#2C1E12] hover:bg-[#443022] text-white font-bold text-xs xs:text-sm transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

