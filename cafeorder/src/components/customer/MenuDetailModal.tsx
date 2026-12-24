import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, Sparkles, MessageSquare, Coffee } from 'lucide-react';
import { MenuItem, SelectedVariant } from '../../types/index.js';
import { formatCurrency } from '../../utils/formatters.js';

interface MenuDetailModalProps {
  menu: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: {
    menuId: string;
    menuName: string;
    menuImage: string;
    quantity: number;
    unitPrice: number;
    selectedVariants: SelectedVariant;
    notes?: string;
  }) => void;
}

export const MenuDetailModal: React.FC<MenuDetailModalProps> = ({
  menu,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  // Variant States
  const [selectedSize, setSelectedSize] = useState<{ name: string; price: number }>({
    name: 'Regular (12oz)',
    price: 0,
  });
  const [selectedSugar, setSelectedSugar] = useState<string>('Normal Sugar (100%)');
  const [selectedIce, setSelectedIce] = useState<string>('Normal Ice');
  const [selectedToppings, setSelectedToppings] = useState<{ name: string; price: number }[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  // Reset variant defaults whenever menu changes
  useEffect(() => {
    setSelectedSize({ name: 'Regular (12oz)', price: 0 });
    setSelectedSugar('Normal Sugar (100%)');
    setSelectedIce('Normal Ice');
    setSelectedToppings([]);
    setQuantity(1);
    setNotes('');
  }, [menu]);

  if (!isOpen || !menu) return null;

  // Detect if drink/coffee/tea vs food based on category/ingredients
  const isDrink =
    menu.categoryId.includes('coffee') ||
    menu.categoryId.includes('tea') ||
    menu.categoryId.includes('non-coffee');

  // Size options
  const sizeOptions = [
    { name: 'Regular (12oz)', price: 0 },
    { name: 'Large (16oz)', price: 5000 },
  ];

  // Sugar options
  const sugarOptions = [
    'Normal Sugar (100%)',
    'Less Sugar (50%)',
    'Slight Sugar (25%)',
    'No Sugar (0%)',
  ];

  // Ice options
  const iceOptions = [
    'Normal Ice',
    'Less Ice',
    'No Ice',
    'Extra Ice',
  ];

  // Available toppings for drinks
  const drinkToppingOptions = [
    { name: 'Extra Espresso Shot', price: 6000 },
    { name: 'Brown Sugar Boba', price: 5000 },
    { name: 'Grass Jelly (Cincau)', price: 4000 },
    { name: 'Caramel Drizzle', price: 4000 },
  ];

  const handleToggleTopping = (topping: { name: string; price: number }) => {
    setSelectedToppings((prev) => {
      const exists = prev.some((t) => t.name === topping.name);
      if (exists) {
        return prev.filter((t) => t.name !== topping.name);
      } else {
        return [...prev, topping];
      }
    });
  };

  // Price Calculation
  const sizePrice = selectedSize.price || 0;
  const toppingsPrice = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  const singleItemPrice = menu.price + sizePrice + toppingsPrice;
  const totalItemPrice = singleItemPrice * quantity;

  const handleSubmit = () => {
    onAddToCart({
      menuId: menu.id,
      menuName: menu.name,
      menuImage: menu.image,
      quantity,
      unitPrice: menu.price,
      selectedVariants: {
        size: isDrink ? selectedSize : undefined,
        sugar: isDrink ? selectedSugar : undefined,
        ice: isDrink ? selectedIce : undefined,
        toppings: isDrink ? selectedToppings : undefined,
      },
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-[#E6E4DD] rounded-t-2xl xs:rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90dvh] sm:max-h-[calc(100dvh-2rem)] flex flex-col text-[#2C1E12] shadow-2xl overflow-hidden">
        {/* Header with Photo & Close Button */}
        <div className="relative w-full h-[min(220px,30dvh)] sm:h-[min(250px,32dvh)] bg-[#F5F5F0] shrink-0">
          <img
            src={menu.image || "/menu-images/placeholder.webp"}
          onError={(event) => { const img = event.currentTarget; if (!img.src.endsWith("/menu-images/placeholder.webp")) img.src = "/menu-images/placeholder.webp"; }}
            alt={menu.name}
            referrerPolicy="no-referrer"
            className="block w-full h-full object-contain"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-2 xs:top-3 xs:top-3.5 right-2 xs:right-3 xs:right-3.5 p-1.5 xs:p-2 rounded-full bg-white/90 hover:bg-white text-[#2C1E12] transition-colors shadow-md backdrop-blur-xs cursor-pointer"
          >
            <X className="w-4 xs:w-5 h-4 xs:h-5" />
          </button>

          {/* Category Pill */}
          <div className="absolute bottom-2 xs:bottom-3 xs:bottom-3.5 left-3 xs:left-4">
            <span className="text-[10px] xs:text-[11px] font-extrabold uppercase tracking-wider px-2 xs:px-3 py-0.5 xs:py-1 rounded-full bg-[#FF6321] text-white shadow-sm">
              {menu.categoryId.replace('cat-', '').toUpperCase()}
            </span>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-3 xs:p-4 sm:p-5 lg:p-6 min-h-0 overflow-y-auto overscroll-contain space-y-3 xs:space-y-4 sm:space-y-5 flex-1 bg-white">
          {/* Menu Title, Description & Base Price */}
          <div>
            <div className="flex items-start justify-between gap-2 xs:gap-3">
              <h2 className="font-serif font-bold text-base xs:text-lg sm:text-xl lg:text-2xl text-[#2C1E12]">
                {menu.name}
              </h2>
              <span className="text-base xs:text-lg font-black text-[#FF6321] font-mono flex-shrink-0">
                {formatCurrency(menu.price)}
              </span>
            </div>
            <p className="text-[11px] xs:text-xs sm:text-sm text-[#786C5E] mt-1.5 xs:mt-2 leading-relaxed">
              {menu.description}
            </p>
          </div>

          {/* DRINK CUSTOMIZATION OPTIONS */}
          {isDrink && (
            <div className="space-y-3 xs:space-y-4 pt-2 xs:pt-3 border-t border-[#F0EDE6]">
              {/* Size Selection */}
              <div>
                <label className="text-[10px] xs:text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-1.5 xs:mb-2">
                  1. Pilihan Ukuran (Size) <span className="text-[#FF6321]">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2 xs:gap-2.5">
                  {sizeOptions.map((opt) => {
                    const isSelected = selectedSize.name === opt.name;
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() => setSelectedSize(opt)}
                        className={`p-2 xs:p-3 rounded-lg xs:rounded-2xl border text-left text-[11px] xs:text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
                            : 'bg-[#F5F5F0] hover:bg-[#EAE7DF] border-[#E6E4DD] text-[#2C1E12]'
                        }`}
                      >
                        <span>{opt.name}</span>
                        <span className={`font-mono text-[10px] xs:text-xs ${isSelected ? 'text-[#FF6321]' : 'text-[#786C5E]'}`}>
                          {opt.price > 0 ? `+${formatCurrency(opt.price)}` : 'Termasuk'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sugar Level */}
              <div>
                <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-2">
                  2. Tingkat Kemanisan (Sugar Level)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {sugarOptions.map((sug) => {
                    const isSelected = selectedSugar === sug;
                    return (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setSelectedSugar(sug)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#2C1E12] border-[#2C1E12] text-white font-bold shadow-2xs'
                            : 'bg-[#F5F5F0] hover:bg-[#EAE7DF] border-[#E6E4DD] text-[#2C1E12]'
                        }`}
                      >
                        {sug}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ice Level */}
              <div>
                <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-2">
                  3. Pilihan Es (Ice Level)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {iceOptions.map((ice) => {
                    const isSelected = selectedIce === ice;
                    return (
                      <button
                        key={ice}
                        type="button"
                        onClick={() => setSelectedIce(ice)}
                        className={`p-2 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-2xs'
                            : 'bg-[#F5F5F0] hover:bg-[#EAE7DF] border-[#E6E4DD] text-[#2C1E12]'
                        }`}
                      >
                        {ice}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extra Toppings */}
              <div>
                <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider block mb-2">
                  4. Tambahan Topping (Opsional)
                </label>
                <div className="space-y-2">
                  {drinkToppingOptions.map((top) => {
                    const isChecked = selectedToppings.some((t) => t.name === top.name);
                    return (
                      <button
                        key={top.name}
                        type="button"
                        onClick={() => handleToggleTopping(top)}
                        className={`w-full p-3 rounded-2xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                          isChecked
                            ? 'bg-amber-50 border-amber-300 text-amber-950 font-bold shadow-2xs'
                            : 'bg-[#F5F5F0] hover:bg-[#EAE7DF] border-[#E6E4DD] text-[#2C1E12]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                              isChecked
                                ? 'bg-amber-600 border-amber-600 text-white'
                                : 'border-[#BAB4A6] bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span>{top.name}</span>
                        </div>
                        <span className="font-mono font-bold text-[#FF6321]">+{formatCurrency(top.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Notes / Special Instructions */}
          <div className="pt-2 border-t border-[#F0EDE6]">
            <label className="text-xs font-bold text-[#786C5E] uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <MessageSquare className="w-3.5 h-3.5 text-[#FF6321]" />
              <span>Catatan Khusus Pesanan (Opsional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pisahkan es batu, minta sedotan ramah lingkungan..."
              rows={2}
              className="w-full p-3 bg-[#F5F5F0] text-[#2C1E12] text-xs rounded-2xl border border-[#E6E4DD] focus:outline-none focus:border-[#FF6321] transition-all"
            />
          </div>
        </div>

        {/* Footer: Quantity Stepper & Submit Button */}
        <div className="p-2.5 xs:p-3 sm:p-4 lg:p-5 bg-[#FAF8F5] border-t border-[#E6E4DD] flex items-center justify-between gap-2 xs:gap-3 sm:gap-4 flex-shrink-0 shadow-lg">
          {/* Quantity Stepper */}
          <div className="flex items-center gap-1 xs:gap-1.5 bg-white p-1 xs:p-1.5 rounded-lg xs:rounded-2xl border border-[#E6E4DD] shadow-2xs">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 xs:w-10 h-8 xs:h-10 rounded-lg bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#2C1E12] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
            >
              <Minus className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
            </button>
            <span className="w-6 xs:w-8 text-center font-black text-[#2C1E12] font-mono text-xs xs:text-sm">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 xs:w-10 h-8 xs:h-10 rounded-lg bg-[#F5F5F0] hover:bg-[#EAE7DF] text-[#2C1E12] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
            >
              <Plus className="w-3 xs:w-3.5 h-3 xs:h-3.5" />
            </button>
          </div>

          {/* Add to Cart Submit */}
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-grow py-2.5 xs:py-3 sm:py-3.5 px-2.5 xs:px-3 sm:px-4 rounded-lg xs:rounded-2xl bg-[#FF6321] hover:bg-[#E55215] text-white font-extrabold text-xs xs:text-sm flex items-center justify-between gap-1.5 xs:gap-2 shadow-md shadow-[#FF6321]/25 transition-all active:scale-98 cursor-pointer min-h-[40px] xs:min-h-[44px]"
          >
            <span>+ Tambah</span>
            <span className="font-mono text-xs xs:text-sm font-black">{formatCurrency(totalItemPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
