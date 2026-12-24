import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  ShoppingBag,
  Clock,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Coffee,
  ArrowRight
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useCart } from '../../context/CartContext.js';
import { MenuItem, Category, Order } from '../../types/index.js';
import { CustomerNavbar } from '../../components/customer/CustomerNavbar.js';
import { PromoBanner } from '../../components/customer/PromoBanner.js';
import { CategoryFilter } from '../../components/customer/CategoryFilter.js';
import { MenuCard } from '../../components/customer/MenuCard.js';
import { MenuDetailModal } from '../../components/customer/MenuDetailModal.js';
import { CartDrawer } from '../../components/customer/CartDrawer.js';
import { CheckoutModal } from '../../components/customer/CheckoutModal.js';
import { OrderStatusModal } from '../../components/customer/OrderStatusModal.js';
import { TablePickerModal } from '../../components/customer/TablePickerModal.js';
import { OrderHistoryModal } from '../../components/customer/OrderHistoryModal.js';
import { formatCurrency } from '../../utils/formatters.js';

interface CustomerMenuPageProps {
  onOpenAdminLogin: () => void;
}

export const CustomerMenuPage: React.FC<CustomerMenuPageProps> = ({ onOpenAdminLogin }) => {
  const {
    addItem,
    setIsCartOpen,
    totalItemsCount,
    total,
    tableNumber,
    setTableNumber,
    activeOrderId,
    setActiveOrderId,
  } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Modals state
  const [selectedMenuForDetail, setSelectedMenuForDetail] = useState<MenuItem | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isTablePickerOpen, setIsTablePickerOpen] = useState<boolean>(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState<boolean>(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);

  useEffect(() => {
    api.getTables().then(res => {
      if (res.success && !res.data.some(t => t.isActive && t.tableNumber === tableNumber)) setIsTablePickerOpen(true);
    }).catch(console.error);
  }, [tableNumber]);

  // Fetch initial categories and menus
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, menuRes] = await Promise.all([
          api.getCategories(),
          api.getMenus(),
        ]);
        if (catRes.success) setCategories(catRes.data);
        if (menuRes.success) setMenus(menuRes.data);
      } catch (err) {
        console.error('Failed to load menu data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filtered menu items
  const filteredMenus = menus.filter((menu) => {
    const matchesCategory =
      selectedCategory === 'all' || menu.categoryId === selectedCategory;
    const matchesSearch =
      menu.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      menu.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (itemData: any) => {
    addItem(itemData);
  };

  const handleOrderCreated = (order: Order) => {
    setTrackedOrderId(order.id);
    setIsStatusModalOpen(true);
  };

  const handleViewActiveOrder = () => {
    if (activeOrderId) {
      setTrackedOrderId(activeOrderId);
      setIsStatusModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#2C1E12] flex flex-col selection:bg-[#FF6321]/20 selection:text-[#2C1E12] pb-24 xs:pb-28 sm:pb-16">
      {/* Top Customer Navigation Bar */}
      <CustomerNavbar
        onOpenTablePicker={() => setIsTablePickerOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrderHistory={() => setIsHistoryModalOpen(true)}
        onOpenAdminPortal={onOpenAdminLogin}
        onViewActiveOrder={handleViewActiveOrder}
        hasActiveOrder={!!activeOrderId}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 py-4 xs:py-5 sm:py-6 space-y-4 xs:space-y-5 sm:space-y-6 w-full">
        {/* Welcome & Table Bento Tile */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 xs:gap-4 p-3 xs:p-4 sm:p-5 lg:p-6 rounded-2xl xs:rounded-3xl bg-white border border-[#E6E4DD] shadow-2xs">
          <div className="flex items-center gap-2.5 xs:gap-3.5 min-w-0">
            <div className="w-10 xs:w-12 h-10 xs:h-12 rounded-2xl bg-[#F5F5F0] border border-[#E6E4DD] flex items-center justify-center text-[#FF6321] shadow-2xs flex-shrink-0">
              <QrCode className="w-5 xs:w-6 h-5 xs:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-[#2C1E12] text-sm xs:text-base sm:text-lg">
                  Meja {tableNumber}
                </span>
                <span className="text-[8px] xs:text-[10px] uppercase font-extrabold tracking-wider px-2 xs:px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                  Scan Aktif
                </span>
              </div>
              <p className="text-[11px] xs:text-xs text-[#786C5E] mt-0.5">
                Selamat datang! Silakan pilih hidangan favorit Anda untuk memesan langsung.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsTablePickerOpen(true)}
            className="self-start sm:self-auto py-1.5 xs:py-2 px-3 xs:px-3.5 rounded-lg xs:rounded-xl bg-[#F3EFEA] hover:bg-[#EAE4DC] text-[#2C1E12] text-[11px] xs:text-xs font-bold border border-[#E6E4DD] transition-all cursor-pointer shadow-2xs active:scale-95 flex-shrink-0"
          >
            Ganti Nomor Meja
          </button>
        </div>

        {/* Promo and Special Announcements Bento Carousel */}
        <PromoBanner
          onSelectPromo={(promo) => {
            if (promo.id === 'promo-1') setSelectedCategory('cat-coffee');
            if (promo.id === 'promo-2') setSelectedCategory('cat-pastry');
            if (promo.id === 'promo-3') setSelectedCategory('cat-food');
          }}
        />

        {/* Sticky Search & Category Navigation */}
        <div className="sticky top-14 xs:top-16 z-30 bg-[#F5F5F0]/95 backdrop-blur-md pt-1 xs:pt-2 pb-2 xs:pb-3 space-y-2 xs:space-y-3 -mx-3 xs:-mx-4 px-3 xs:px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b border-[#E6E4DD]">
          {/* Search Input */}
          <div className="relative w-full">
            <Search className="absolute left-3 xs:left-4 top-1/2 -translate-y-1/2 w-3.5 xs:w-4 h-3.5 xs:h-4 text-[#786C5E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kopi, pastry, toast, pasta, dessert..."
              className="w-full pl-9 xs:pl-11 pr-12 xs:pr-16 py-2 xs:py-3 bg-white text-[#2C1E12] placeholder-[#786C5E] text-xs xs:text-sm rounded-xl xs:rounded-2xl border border-[#E6E4DD] focus:outline-none focus:border-[#FF6321] focus:ring-1 focus:ring-[#FF6321]/30 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 xs:right-4 top-1/2 -translate-y-1/2 text-[10px] xs:text-xs font-semibold text-[#786C5E] hover:text-[#2C1E12] bg-[#F5F5F0] px-1.5 xs:px-2 py-0.5 xs:py-1 rounded-lg cursor-pointer"
              >
                Hapus
              </button>
            )}
          </div>

          {/* Category Filter Bento Chips */}
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        {/* Menu Items Bento Grid */}
        <section className="space-y-3 xs:space-y-4 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 xs:gap-2.5 min-w-0">
              <h2 className="font-serif font-bold text-lg xs:text-xl sm:text-2xl text-[#2C1E12]">
                {selectedCategory === 'all'
                  ? 'Semua Menu Cafe'
                  : categories.find((c) => c.id === selectedCategory)?.name || 'Pilihan Menu'}
              </h2>
              <span className="text-[10px] xs:text-xs font-semibold text-[#786C5E] bg-[#EAE7DF] px-2 xs:px-2.5 py-0.5 rounded-full font-mono whitespace-nowrap">
                {filteredMenus.length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-16 xs:py-20 text-center text-[#786C5E] space-y-2">
              <Coffee className="w-6 xs:w-8 h-6 xs:h-8 animate-bounce mx-auto text-[#FF6321]" />
              <p className="text-xs xs:text-sm font-semibold">Menyiapkan daftar menu artisan...</p>
            </div>
          ) : filteredMenus.length === 0 ? (
            <div className="py-12 xs:py-16 text-center text-[#786C5E] space-y-2 bg-white rounded-2xl xs:rounded-3xl border border-[#E6E4DD] p-4 xs:p-6 sm:p-8 shadow-2xs">
              <Coffee className="w-8 xs:w-10 h-8 xs:h-10 mx-auto text-[#BAB4A6]" />
              <h3 className="font-serif font-bold text-[#2C1E12] text-base xs:text-lg">Menu Tidak Ditemukan</h3>
              <p className="text-[11px] xs:text-xs text-[#786C5E] max-w-sm mx-auto">
                Coba gunakan kata kunci pencarian lain atau pilih kategori menu yang berbeda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredMenus.map((menu) => (
                <MenuCard
                  key={menu.id}
                  menu={menu}
                  onSelect={(m) => setSelectedMenuForDetail(m)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Floating Bottom Cart Bar (Mobile-first Floating Bento Pill) */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-2 xs:bottom-3 sm:bottom-4 inset-x-2 xs:inset-x-3 sm:inset-x-auto sm:right-4 sm:w-96 z-40 animate-in slide-in-from-bottom duration-300">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-2.5 xs:py-3 xs:py-3.5 px-3 xs:px-4 rounded-2xl xs:rounded-3xl bg-[#2C1E12] text-white font-extrabold text-xs xs:text-sm flex items-center justify-between shadow-xl shadow-black/20 border border-[#3D2C1E] active:scale-98 transition-all cursor-pointer hover:bg-[#3D2C1E]"
          >
            <div className="flex items-center gap-2 xs:gap-3 min-w-0">
              <div className="w-6 xs:w-8 h-6 xs:h-8 rounded-lg xs:rounded-xl bg-[#FF6321] text-white font-mono text-[10px] xs:text-xs font-black flex items-center justify-center shadow-xs flex-shrink-0">
                {totalItemsCount}
              </div>
              <div className="text-left leading-tight min-w-0">
                <div className="text-[9px] xs:text-[10px] font-bold uppercase tracking-wider text-[#BAB4A6]">
                  Keranjang Meja {tableNumber}
                </div>
                <div className="text-[10px] xs:text-xs font-black text-white truncate">Lihat & Pesan</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 xs:gap-2 flex-shrink-0">
              <span className="font-mono text-xs xs:text-sm font-black text-[#FF6321]">{formatCurrency(total)}</span>
              <div className="p-1 xs:p-1.5 rounded-lg bg-white/10 text-white">
                <ShoppingBag className="w-3.5 xs:w-4 h-3.5 xs:h-4" />
              </div>
            </div>
          </button>
        </div>
      )}

      {/* MODALS & DRAWERS */}
      {/* 1. Menu Customization Detail Modal */}
      <MenuDetailModal
        menu={selectedMenuForDetail}
        isOpen={!!selectedMenuForDetail}
        onClose={() => setSelectedMenuForDetail(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 2. Cart Slide-Over Drawer */}
      <CartDrawer
        onOpenCheckout={async () => { try { const res = await api.getTables(); if (res.success && res.data.some(t => t.isActive && t.tableNumber === tableNumber)) setIsCheckoutOpen(true); else setIsTablePickerOpen(true); } catch { setIsTablePickerOpen(true); } }}
        onOpenTablePicker={() => setIsTablePickerOpen(true)}
      />

      {/* 3. Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={handleOrderCreated}
      />

      {/* 4. Real-Time Order Tracking Timeline Modal */}
      <OrderStatusModal
        orderId={trackedOrderId}
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
      />

      {/* 5. Table Picker Modal */}
      <TablePickerModal
        isOpen={isTablePickerOpen}
        onClose={() => setIsTablePickerOpen(false)}
        currentTable={tableNumber}
        onSelectTable={(tbl) => setTableNumber(tbl)}
      />

      {/* 6. Order History Modal */}
      <OrderHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        onSelectOrder={(id) => {
          setTrackedOrderId(id);
          setIsStatusModalOpen(true);
        }}
      />
    </div>
  );
};

