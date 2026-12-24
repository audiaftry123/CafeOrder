import {
  MenuItem,
  Category,
  Ingredient,
  CafeTable,
  Order,
  OrderStatus,
  PaymentStatus,
  DashboardStats,
  MLForecastData,
  CafeSettings,
  User,
  Promo,
} from '../types/index.js';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('cafeorder_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const urgencyLevel = (urgency: string): 'High' | 'Medium' | 'Low' => {
  if (urgency.includes('Kritis')) return 'High';
  if (urgency.includes('Peringatan')) return 'Medium';
  return 'Low';
};

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ success: boolean; token: string; user: User; message?: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  async getMe(): Promise<{ success: boolean; user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Categories
  async getCategories(): Promise<{ success: boolean; data: Category[] }> {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  async createCategory(payload: Partial<Category>): Promise<{ success: boolean; data: Category }> {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateCategory(id: string, payload: Partial<Category>): Promise<{ success: boolean; data: Category }> {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteCategory(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Menus
  async getMenus(params?: { category?: string; search?: string; availableOnly?: boolean }): Promise<{ success: boolean; data: MenuItem[] }> {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.availableOnly) query.append('availableOnly', 'true');

    const res = await fetch(`${API_BASE}/menus?${query.toString()}`);
    return res.json();
  },

  async getMenuById(id: string): Promise<{ success: boolean; data: MenuItem }> {
    const res = await fetch(`${API_BASE}/menus/${id}`);
    return res.json();
  },

  async uploadImage(file: File): Promise<{ success: boolean; data: { url: string; publicId: string; secureUrl: string }; message?: string }> {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem('cafeorder_token');
    const res = await fetch(`${API_BASE}/uploads/menu-image`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    return res.json();
  },

  async createMenu(payload: Partial<MenuItem>): Promise<{ success: boolean; data: MenuItem }> {
    const res = await fetch(`${API_BASE}/menus`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateMenu(id: string, payload: Partial<MenuItem>): Promise<{ success: boolean; data: MenuItem }> {
    const res = await fetch(`${API_BASE}/menus/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteMenu(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/menus/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Ingredients
  async getIngredients(): Promise<{ success: boolean; data: Ingredient[] }> {
    const res = await fetch(`${API_BASE}/ingredients`);
    return res.json();
  },

  async createIngredient(payload: Partial<Ingredient>): Promise<{ success: boolean; data: Ingredient }> {
    const res = await fetch(`${API_BASE}/ingredients`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateIngredient(id: string, payload: Partial<Ingredient>): Promise<{ success: boolean; data: Ingredient }> {
    const res = await fetch(`${API_BASE}/ingredients/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async adjustIngredientStock(id: string, payload: { delta?: number; newStock?: number }): Promise<{ success: boolean; data: Ingredient }> {
    const res = await fetch(`${API_BASE}/ingredients/${id}/stock`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteIngredient(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/ingredients/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Tables
  async getTables(): Promise<{ success: boolean; data: CafeTable[] }> {
    const res = await fetch(`${API_BASE}/tables`);
    return res.json();
  },

  async createTable(payload: Partial<CafeTable>): Promise<{ success: boolean; data: CafeTable }> {
    const res = await fetch(`${API_BASE}/tables`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateTable(id: string, payload: Partial<CafeTable>): Promise<{ success: boolean; data: CafeTable }> {
    const res = await fetch(`${API_BASE}/tables/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async deleteTable(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/tables/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  // Orders
  async getOrders(params?: { status?: string; table?: string; limit?: number }): Promise<{ success: boolean; data: Order[] }> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.table) query.append('table', params.table);
    if (params?.limit) query.append('limit', String(params.limit));

    const res = await fetch(`${API_BASE}/orders?${query.toString()}`, { headers: getAuthHeaders() });
    return res.json();
  },

  async getOrderById(id: string): Promise<{ success: boolean; data: Order }> {
    const res = await fetch(`${API_BASE}/orders/${id}`);
    return res.json();
  },

  async createOrder(payload: {
    tableNumber: string;
    customerName?: string;
    items: any[];
    paymentMethod: string;
    notes?: string;
  }): Promise<{ success: boolean; data: Order; stockWarnings?: string[]; message?: string }> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<{ success: boolean; data: Order }> {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async updatePaymentStatus(id: string, paymentStatus: PaymentStatus): Promise<{ success: boolean; data: Order }> {
    const res = await fetch(`${API_BASE}/orders/${id}/payment`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ paymentStatus }),
    });
    return res.json();
  },

  // Analytics & ML
  async getDashboardStats(): Promise<{ success: boolean; data: DashboardStats }> {
    const res = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async getMLForecast(): Promise<{ success: boolean; data: MLForecastData }> {
    const res = await fetch(`${API_BASE}/ml/forecast`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async getSalesForecast(days = 7): Promise<{ success: boolean; data: any }> {
    const res = await fetch(`${API_BASE}/ml/forecast`, {
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (json.success && json.data) {
      return {
        success: true,
        data: {
          totalPredictedRevenue: json.data.summary.forecastNext7DaysRevenue,
          totalPredictedOrders: json.data.dailySalesForecast.reduce((s: number, d: any) => s + d.predictedOrders, 0),
          predictions: json.data.dailySalesForecast.map((d: any) => ({
            ...d,
            confidenceUpper: d.upperBound,
            confidenceLower: d.lowerBound,
          })),
        },
      };
    }
    return json;
  },

  async getPeakHoursAnalysis(): Promise<{ success: boolean; data: any }> {
    const res = await fetch(`${API_BASE}/ml/forecast`, {
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (json.success && json.data) {
      return {
        success: true,
        data: {
          hourlyDistribution: json.data.peakHoursClustering.map((c: any) => ({
            hour: c.hour,
            intensityScore: c.averageOrders,
          })),
          recommendations: json.data.peakHoursClustering.slice(0, 4).map((c: any) => ({
            timeWindow: `${c.hour}:00 - ${Number.parseInt(c.hour, 10) + 1}:00 WIB`,
            trafficLevel: c.trafficLevel,
            recommendedStaff: `${c.recommendedStaff} Staff (Barista + Kasir)`,
          })),
        },
      };
    }
    return json;
  },

  async getInventoryRecommendations(): Promise<{ success: boolean; data: any }> {
    const res = await fetch(`${API_BASE}/ml/forecast`, {
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (json.success && json.data) {
      return {
        success: true,
        data: json.data.inventoryRecommendations.map((r: any) => ({
          ingredientId: r.ingredientId,
          ingredientName: r.name,
          currentStock: r.currentStock,
          unit: r.unit,
          daysUntilStockOut: r.estimatedDaysRemaining,
          recommendedRestockAmount: r.recommendedOrderQty,
          urgency: urgencyLevel(r.urgency),
        })),
      };
    }
    return json;
  },

  // Settings
  async getSettings(): Promise<{ success: boolean; data: CafeSettings }> {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
  },

  async updateSettings(payload: Partial<CafeSettings>): Promise<{ success: boolean; data: CafeSettings }> {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    return res.json();
  },

  async getUsers(): Promise<{ success: boolean; data: User[] }> {
    const res = await fetch(`${API_BASE}/users`, {
      headers: getAuthHeaders(),
    });
    return res.json();
  },

  async resetUserPassword(userId: string, newPassword: string): Promise<{ success: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/users/${userId}/reset-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ newPassword }),
    });
    return res.json();
  },

  async getPromos(): Promise<{ success: boolean; data: Promo[] }> {
    const res = await fetch(`${API_BASE}/promos`);
    return res.json();
  },

  async updatePromo(id: number, payload: Partial<Promo>): Promise<{ success: boolean; data: Promo; message?: string }> {
    const res = await fetch(`${API_BASE}/promos/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async uploadPromoImage(file: File): Promise<{ success: boolean; data: { url: string; publicId: string }; message?: string }> {
    const formData = new FormData();
    formData.append('image', file);
    const token = localStorage.getItem('cafeorder_token');
    const res = await fetch(`${API_BASE}/uploads/promo-image`, {
      method: 'POST',
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    });
    const body = await res.json().catch(() => null);
    if (body) return body;
    return { success: false, data: { url: '', publicId: '' }, message: res.status === 413 ? 'Ukuran file terlalu besar' : 'Upload gagal' };
  },
};
