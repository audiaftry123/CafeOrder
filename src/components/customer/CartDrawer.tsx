import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, QrCode } from 'lucide-react';
import { useCart } from '../../context/CartContext.js';
import { formatCurrency } from '../../utils/formatters.js';

interface CartDrawerProps {
  onOpenCheckout: () => void;
  onOpenTablePicker: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout, onOpenTablePicker }) => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    taxAmount,
    total,
    tableNumber,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      {/* Click outside to close */}
      <button
        type="button"
        aria-label="Tutup keranjang"
        onClick={() => setIsCartOpen(false)}
        className="flex-grow cursor-pointer border-0 bg-transparent p-0"
      />

      {/* Drawer Container */}
      <div className="w-full max-w-md bg-white border-l border-[#E6E4DD] h-full flex flex-col text-[#2C1E12] shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-3 xs:p-4 sm:p-5 border-b border-[#E6E4DD] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2 xs:gap-3 min-w-0">
            <div className="p-2 xs:p-2.5 rounded-xl xs:rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] text-[#FF6321] flex-shrink-0">
              <ShoppingBag className="w-4 xs:w-5 h-4 xs:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-base xs:text-lg text-[#2C1E12]">Keranjang Pesanan</h2>
              <button
                type="button"
                onClick={onOpenTablePicker}
                className="text-[10px] xs:text-xs text-[#FF6321] hover:text-[#E55215] flex items-center gap-0.5 xs:gap-1 font-bold cursor-pointer"
              >
                <QrCode className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
                <span className="truncate">Meja {tableNumber} (ganti)</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 xs:p-2 rounded-lg xs:rounded-xl bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#786C5E] hover:text-[#2C1E12] transition-colors cursor-pointer flex-shrink-0"
          >
            <X className="w-4 xs:w-5 h-4 xs:h-5" />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-grow overflow-y-auto p-3 xs:p-4 sm:p-5 space-y-2.5 xs:space-y-3 xs:space-y-3.5 bg-[#FAF8F5]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 xs:p-6 text-[#786C5E]">
              <div className="w-12 xs:w-16 h-12 xs:h-16 rounded-2xl xs:rounded-3xl bg-white border border-[#E6E4DD] flex items-center justify-center text-[#BAB4A6] mb-2 xs:mb-3 shadow-2xs">
                <ShoppingBag className="w-6 xs:w-8 h-6 xs:h-8" />
              </div>
              <h3 className="font-serif font-bold text-sm xs:text-base text-[#2C1E12]">Keranjang Masih Kosong</h3>
              <p className="text-xs text-[#786C5E] mt-1 max-w-xs leading-relaxed">
                Pilih menu kopi atau makanan favorit Anda untuk dimasukkan ke dalam pesanan.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-[10px] xs:text-xs text-[#786C5E] font-semibold pb-1">
                <span>Daftar Menu ({items.length})</span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-rose-600 hover:text-rose-700 flex items-center gap-0.5 xs:gap-1 hover:underline cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
                  <span>Kosongkan</span>
                </button>
              </div>

              {items.map((item, index) => {
                const variants = item.selectedVariants;
                return (
                  <div
                    key={item.id || index}
                    className="p-2.5 xs:p-4 rounded-xl xs:rounded-2xl bg-white border border-[#E6E4DD] shadow-2xs flex flex-col gap-2.5 xs:gap-3"
                  >
                    <div className="flex gap-2 xs:gap-3 items-start">
                      {/* Menu Thumb */}
                      <img
                        src={item.menuImage}
                        alt={item.menuName}
                        referrerPolicy="no-referrer"
                        className="w-12 xs:w-14 h-12 xs:h-14 rounded-lg xs:rounded-xl object-cover bg-[#F5F5F0] border border-[#E6E4DD] flex-shrink-0"
                      />

                      {/* Info & Price */}
                      <div className="flex-grow min-w-0">
                        <h4 className="font-bold text-xs xs:text-sm text-[#2C1E12] truncate">
                          {item.menuName}
                        </h4>
                        <span className="text-[10px] xs:text-xs font-mono font-black text-[#FF6321]">
                          {formatCurrency(item.unitPrice + item.variantsPrice)}
                        </span>

                        {/* Variants Badges */}
                        <div className="mt-1 flex flex-wrap gap-0.5 xs:gap-1 text-[8px] xs:text-[10px]">
                          {variants.size && (
                            <span className="px-1 xs:px-1.5 py-0.5 rounded-md bg-[#F5F5F0] text-[#2C1E12] font-semibold border border-[#E6E4DD]">
                              {variants.size.name}
                            </span>
                          )}
                          {variants.sugar && (
                            <span className="px-1 xs:px-1.5 py-0.5 rounded-md bg-[#F5F5F0] text-[#786C5E] border border-[#E6E4DD]">
                              {variants.sugar}
                            </span>
                          )}
                          {variants.ice && (
                            <span className="px-1 xs:px-1.5 py-0.5 rounded-md bg-[#F5F5F0] text-[#786C5E] border border-[#E6E4DD]">
                              {variants.ice}
                            </span>
                          )}
                          {variants.toppings?.map((t) => (
                            <span
                              key={t.name}
                              className="px-1 xs:px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 font-medium"
                            >
                              +{t.name}
                            </span>
                          ))}
                        </div>

                        {/* Special Note */}
                        {item.notes && (
                          <p className="mt-1 text-[9px] xs:text-[11px] text-[#786C5E] italic bg-[#F5F5F0] p-1 xs:p-1.5 rounded-lg border border-[#E6E4DD]">
                            "{item.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stepper and Row Subtotal */}
                    <div className="pt-2 xs:pt-2.5 border-t border-[#F0EDE6] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 bg-[#F5F5F0] p-0.5 xs:p-1 rounded-lg xs:rounded-xl border border-[#E6E4DD]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(index, item.quantity - 1)}
                          className="w-7 xs:w-9 h-7 xs:h-9 rounded-lg bg-white hover:bg-[#EAE7DF] text-[#2C1E12] flex items-center justify-center shadow-2xs cursor-pointer"
                        >
                          <Minus className="w-2.5 xs:w-3 h-2.5 xs:h-3" />
                        </button>
                        <span className="w-5 xs:w-6 text-center font-bold text-xs font-mono text-[#2C1E12]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(index, item.quantity + 1)}
                          className="w-7 xs:w-9 h-7 xs:h-9 rounded-lg bg-white hover:bg-[#EAE7DF] text-[#2C1E12] flex items-center justify-center shadow-2xs cursor-pointer"
                        >
                          <Plus className="w-2.5 xs:w-3 h-2.5 xs:h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 xs:gap-3">
                        <span className="font-mono font-black text-xs xs:text-sm text-[#2C1E12]">
                          {formatCurrency(item.subtotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="text-[#BAB4A6] hover:text-rose-600 p-0.5 xs:p-1 cursor-pointer transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 xs:w-4 h-3.5 xs:h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Drawer Footer / Checkout Summary */}
        {items.length > 0 && (
          <div className="p-3 xs:p-4 sm:p-5 bg-white border-t border-[#E6E4DD] space-y-2.5 xs:space-y-3 xs:space-y-3.5 shadow-lg">
            {/* Calculation summary */}
            <div className="space-y-1 xs:space-y-1.5 text-[10px] xs:text-xs text-[#786C5E]">
              <div className="flex justify-between">
                <span>Subtotal Menu</span>
                <span className="font-mono font-semibold text-[#2C1E12]">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pajak Restoran PB1 (10%)</span>
                <span className="font-mono font-semibold text-[#2C1E12]">{formatCurrency(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-xs xs:text-sm font-bold text-[#2C1E12] pt-1.5 xs:pt-2 border-t border-[#E6E4DD]">
                <span>Total Pembayaran</span>
                <span className="font-mono text-sm xs:text-base text-[#FF6321] font-black">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                onOpenCheckout();
              }}
              className="w-full py-2.5 xs:py-3 xs:py-3.5 px-3 xs:px-4 rounded-xl xs:rounded-2xl bg-[#FF6321] hover:bg-[#E55215] text-white font-extrabold text-xs xs:text-sm flex items-center justify-center gap-1.5 xs:gap-2 shadow-md shadow-[#FF6321]/25 transition-all active:scale-98 cursor-pointer"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="w-3.5 xs:w-4 h-3.5 xs:h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

