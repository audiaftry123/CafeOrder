import React from 'react';
import { Coffee, CupSoda, Leaf, UtensilsCrossed, Cookie, Cake, LayoutGrid } from 'lucide-react';
import { Category } from '../../types/index.js';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
}

const getCategoryIcon = (iconName?: string) => {
  switch (iconName) {
    case 'Coffee':
      return Coffee;
    case 'CupSoda':
      return CupSoda;
    case 'Leaf':
      return Leaf;
    case 'UtensilsCrossed':
      return UtensilsCrossed;
    case 'Cookie':
      return Cookie;
    case 'Cake':
      return Cake;
    default:
      return Coffee;
  }
};

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="py-1.5 xs:py-2 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-2.5 min-w-max pb-1">
        {/* "Semua Menu" Button */}
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-3 xs:px-4 py-1.5 xs:py-2.5 rounded-lg xs:rounded-2xl text-[11px] xs:text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 xs:gap-2 border cursor-pointer whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
              : 'bg-white hover:bg-[#FAF8F5] border-[#E6E4DD] text-[#786C5E] hover:text-[#2C1E12] shadow-2xs'
          }`}
        >
          <LayoutGrid className={`w-3.5 xs:w-4 h-3.5 xs:h-4 flex-shrink-0 ${selectedCategory === 'all' ? 'text-[#FF6321]' : 'text-[#786C5E]'}`} />
          <span>Menu</span>
        </button>

        {/* Category Items */}
        {categories.map((cat) => {
          const IconComp = getCategoryIcon(cat.icon);
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3 xs:px-4 py-1.5 xs:py-2.5 rounded-lg xs:rounded-2xl text-[11px] xs:text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 xs:gap-2 border cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[#2C1E12] border-[#2C1E12] text-white shadow-sm'
                  : 'bg-white hover:bg-[#FAF8F5] border-[#E6E4DD] text-[#786C5E] hover:text-[#2C1E12] shadow-2xs'
              }`}
            >
              <IconComp className={`w-3.5 xs:w-4 h-3.5 xs:h-4 flex-shrink-0 ${isSelected ? 'text-[#FF6321]' : 'text-[#786C5E]'}`} />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

