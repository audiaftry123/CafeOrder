export type Role = 'admin' | 'cashier';

export type PromoMediaType = 'image' | 'video';

export interface Promo {
  id: number;
  label: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  videoUrl?: string;
  mediaType?: PromoMediaType;
  imagePublicId: string;
  isActive: boolean;
  theme: 'dark' | 'light';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  order: number;
}

export interface MenuVariant {
  id: string;
  menuId?: string;
  name: string;
  type: 'size' | 'sugar' | 'ice' | 'topping';
  additionalPrice: number;
}

export interface MenuIngredient {
  ingredientId: string;
  ingredientName?: string;
  quantity: number; // in unit (e.g. 18 for grams, 100 for ml)
  unit?: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  isPopular?: boolean;
  isRecommended?: boolean;
  stock?: number;
  preparationTimeMinutes?: number;
  ingredients: MenuIngredient[];
  variants?: MenuVariant[];
  createdAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'gram' | 'ml' | 'pcs' | 'portion' | 'kg' | 'liter';
  stock: number;
  minStock?: number;
  minimumStock: number;
  costPerUnit: number;
  updatedAt: string;
}

export type TableStatus = 'Kosong' | 'Terisi' | 'Reservasi';

export interface CafeTable {
  id: string;
  tableNumber: string;
  qrCodeUrl: string;
  isActive: boolean;
  capacity: number;
  location?: string;
  status?: TableStatus;
}

export type OrderStatus = 'Menunggu' | 'Dikonfirmasi' | 'Diproses' | 'Siap' | 'Selesai' | 'Dibatalkan';
export type PaymentStatus = 'Belum Bayar' | 'Sudah Bayar' | 'Lunas' | 'Gagal';
export type PaymentMethod = 'QRIS' | 'Tunai di Kasir' | 'Transfer Bank' | 'Kartu Debit/Kredit';

export interface SelectedVariant {
  size?: { name: string; price: number };
  sugar?: string;
  ice?: string;
  toppings?: { name: string; price: number }[];
}

export interface OrderItem {
  id: string;
  menuId: string;
  menuName: string;
  menuImage: string;
  quantity: number;
  unitPrice: number;
  variantsPrice: number;
  subtotal: number;
  selectedVariants: SelectedVariant;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. ORD-2025-0815-001
  tableId: string;
  tableNumber: string;
  customerName?: string;
  items: OrderItem[];
  subtotal: number;
  taxRate: number; // 0.10 for 10%
  taxAmount: number;
  serviceFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface DashboardStats {
  todayOrdersCount: number;
  todayRevenue: number;
  activeOrdersCount: number;
  availableMenusCount: number;
  totalMenusCount: number;
  lowStockIngredientsCount: number;
  hourlySales: { hour: string; orders: number; revenue: number }[];
  topSellingMenus: { menuId: string; name: string; categoryName: string; totalSold: number; revenue: number; image: string }[];
  recentOrders: Order[];
}

export interface MLForecastData {
  summary: {
    forecastNext7DaysRevenue: number;
    projectedGrowthPercent: number;
    peakRushHours: string[];
    criticalRestockCount: number;
    confidenceScore: number;
  };
  dailySalesForecast: {
    date: string;
    dayName: string;
    actualRevenue?: number;
    predictedRevenue: number;
    lowerBound: number;
    upperBound: number;
    predictedOrders: number;
  }[];
  peakHoursClustering: {
    hour: string;
    trafficLevel: 'Rendah' | 'Sedang' | 'Tinggi' | 'Puncak (Peak)';
    averageOrders: number;
    clusterGroup: number;
    recommendedStaff: number;
  }[];
  inventoryRecommendations: {
    ingredientId: string;
    name: string;
    currentStock: number;
    unit: string;
    dailyBurnRate: number;
    estimatedDaysRemaining: number;
    reorderPoint: number;
    recommendedOrderQty: number;
    urgency: 'Aman' | 'Peringatan' | 'Kritis (Segera Pesan)';
  }[];
  menuCrossSellRecommendations: {
    primaryMenu: string;
    recommendedWith: string;
    confidence: number;
    liftFactor: number;
    suggestedComboPrice: number;
  }[];
}

export interface CafeSettings {
  cafeName: string;
  tagline: string;
  address: string;
  phoneNumber: string;
  wifiSsid: string;
  wifiPassword: string;
  taxPercent: number;
  serviceFeePercent: number;
  currency: string;
  autoDeductStock: boolean;
}
