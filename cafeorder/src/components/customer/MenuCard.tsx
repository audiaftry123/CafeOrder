import React from 'react';
import { Plus, Flame, Sparkles, Clock, Ban } from 'lucide-react';
import { MenuItem } from '../../types/index.js';
import { formatCurrency } from '../../utils/formatters.js';

interface MenuCardProps {
  menu: MenuItem;
  onSelect: (menu: MenuItem) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({ menu, onSelect }) => {
  const isAvailable = menu.isAvailable;

  return (
    <div
      onClick={() => isAvailable && onSelect(menu)}
      className={`group relative rounded-2xl xs:rounded-3xl bg-white border border-[#E6E4DD] overflow-hidden shadow-sm transition-all duration-300 flex flex-col justify-between ${
        isAvailable
          ? 'hover:border-[#D5D1C8] hover:shadow-md cursor-pointer active:scale-[0.98]'
          : 'opacity-60 grayscale-[30%] cursor-not-allowed'
      }`}
    >
      {/* Image Container with Badges */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F5F5F0]">
        <img
          src={menu.image || "/menu-images/placeholder.webp"}
          onError={(event) => { const img = event.currentTarget; if (!img.src.endsWith("/menu-images/placeholder.webp")) img.src = "/menu-images/placeholder.webp"; }}
          alt={menu.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-2 xs:top-3 left-2 xs:left-3 flex flex-wrap gap-1 xs:gap-1.5 z-10">
          {menu.isPopular && isAvailable && (
            <span className="inline-flex items-center gap-0.5 xs:gap-1 px-1.5 xs:px-2.5 py-0.5 xs:py-1 rounded-full bg-[#FF6321] text-white text-[9px] xs:text-[10px] font-extrabold shadow-sm">
              <Flame className="w-2.5 xs:w-3 h-2.5 xs:h-3 fill-white" />
              Populer
            </span>
          )}
          {menu.isRecommended && isAvailable && (
            <span className="inline-flex items-center gap-0.5 xs:gap-1 px-1.5 xs:px-2.5 py-0.5 xs:py-1 rounded-full bg-[#2C1E12] text-white text-[9px] xs:text-[10px] font-extrabold shadow-sm border border-white/20">
              <Sparkles className="w-2.5 xs:w-3 h-2.5 xs:h-3 text-[#FF6321]" />
              Pilihan Chef
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-stone-900/80 backdrop-blur-xs flex flex-col items-center justify-center text-rose-200 p-2 xs:p-3 text-center z-20">
            <Ban className="w-5 xs:w-7 h-5 xs:h-7 text-rose-400 mb-0.5 xs:mb-1" />
            <span className="font-bold text-[9px] xs:text-xs uppercase tracking-wider bg-rose-950/90 text-rose-200 px-2 py-0.5 rounded-lg border border-rose-800">
              Habis / Kosong
            </span>
            <p className="text-[9px] xs:text-[10px] text-stone-300 mt-0.5 xs:mt-1">Stok bahan sedang disiapkan</p>
          </div>
        )}

        {/* Prep Time Pill */}
        {menu.preparationTimeMinutes && isAvailable && (
          <div className="absolute bottom-2 xs:bottom-2.5 left-2 xs:left-3 px-2 xs:px-2.5 py-0.5 xs:py-1 rounded-lg bg-white/90 backdrop-blur-md text-[9px] xs:text-[10px] text-[#2C1E12] font-semibold flex items-center gap-0.5 xs:gap-1 shadow-xs">
            <Clock className="w-2.5 xs:w-3 h-2.5 xs:h-3 text-[#FF6321]" />
            <span>~{menu.preparationTimeMinutes} mnt</span>
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-3 xs:p-4 sm:p-5 flex flex-col flex-grow justify-between gap-3 bg-white">
        <div className="space-y-1">
          <h3 className="font-serif font-bold text-sm xs:text-base sm:text-lg text-[#2C1E12] group-hover:text-[#FF6321] transition-colors line-clamp-1">
            {menu.name}
          </h3>
          <p className="text-[11px] xs:text-xs text-[#786C5E] line-clamp-2 min-h-[2.5em] leading-relaxed">
            {menu.description}
          </p>
        </div>

        {/* Price & Action Button */}
        <div className="pt-2 xs:pt-3 border-t border-[#F0EDE6] flex items-center justify-between gap-2">
          <div>
            <span className="text-[9px] xs:text-[10px] text-[#786C5E] uppercase tracking-wider block font-semibold">Harga</span>
            <span className="text-sm xs:text-base sm:text-base font-black text-[#2C1E12] font-mono">
              {formatCurrency(menu.price)}
            </span>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            className={`px-2.5 xs:px-3.5 py-2 xs:py-2.5 rounded-lg xs:rounded-xl text-[9px] xs:text-xs font-bold flex items-center gap-1 xs:gap-1.5 transition-all shadow-xs cursor-pointer min-h-[36px] xs:min-h-[40px] flex-shrink-0 ${
              isAvailable
                ? 'bg-[#FF6321] hover:bg-[#E55215] text-white hover:shadow-sm active:scale-95'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            <Plus className="w-3 xs:w-3.5 h-3 xs:h-3.5 stroke-[3]" />
            <span className="hidden xs:inline">Tambah</span>
          </button>
        </div>
      </div>
    </div>
  );
};

