import React, { createContext, useContext, useState, useEffect } from 'react';
import { OrderItem, SelectedVariant } from '../types/index.js';

interface CartContextType {
  tableNumber: string;
  setTableNumber: (tbl: string) => void;
  items: OrderItem[];
  addItem: (item: {
    menuId: string;
    menuName: string;
    menuImage: string;
    quantity: number;
    unitPrice: number;
    selectedVariants: SelectedVariant;
    notes?: string;
  }) => void;
  updateQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  taxAmount: number;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  activeOrderId: string | null;
  setActiveOrderId: (id: string | null) => void;
  customerOrderHistory: string[];
  addCustomerOrderHistory: (orderId: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Read table from URL params if present
  const [tableNumber, setTableNumberState] = useState<string>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tblParam = urlParams.get('table');
    if (tblParam) return String(tblParam).padStart(2, '0');
    return localStorage.getItem('cafeorder_table') || '05';
  });

  const [items, setItems] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('cafeorder_cart_items');
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrderId, setActiveOrderIdState] = useState<string | null>(() => {
    return localStorage.getItem('cafeorder_active_order_id') || null;
  });

  const [customerOrderHistory, setCustomerOrderHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('cafeorder_customer_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Watch URL params for table
  useEffect(() => {
    const checkTableInUrl = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const tblParam = urlParams.get('table');
      if (tblParam) {
        const formatted = String(tblParam).padStart(2, '0');
        setTableNumberState(formatted);
        localStorage.setItem('cafeorder_table', formatted);
      }
    };
    checkTableInUrl();
    window.addEventListener('popstate', checkTableInUrl);
    return () => window.removeEventListener('popstate', checkTableInUrl);
  }, []);

  const setTableNumber = (tbl: string) => {
    const formatted = String(tbl).padStart(2, '0');
    setTableNumberState(formatted);
    localStorage.setItem('cafeorder_table', formatted);
  };

  const setActiveOrderId = (id: string | null) => {
    setActiveOrderIdState(id);
    if (id) {
      localStorage.setItem('cafeorder_active_order_id', id);
    } else {
      localStorage.removeItem('cafeorder_active_order_id');
    }
  };

  const addCustomerOrderHistory = (orderId: string) => {
    setCustomerOrderHistory((prev) => {
      const updated = [orderId, ...prev.filter((id) => id !== orderId)];
      localStorage.setItem('cafeorder_customer_history', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    localStorage.setItem('cafeorder_cart_items', JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: {
    menuId: string;
    menuName: string;
    menuImage: string;
    quantity: number;
    unitPrice: number;
    selectedVariants: SelectedVariant;
    notes?: string;
  }) => {
    let variantsPrice = 0;
    if (newItem.selectedVariants.size) {
      variantsPrice += newItem.selectedVariants.size.price || 0;
    }
    if (newItem.selectedVariants.toppings) {
      newItem.selectedVariants.toppings.forEach((t) => {
        variantsPrice += t.price || 0;
      });
    }

    const itemUnitPrice = newItem.unitPrice + variantsPrice;
    const subtotal = itemUnitPrice * newItem.quantity;

    const fullItem: OrderItem = {
      id: `cart-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      menuId: newItem.menuId,
      menuName: newItem.menuName,
      menuImage: newItem.menuImage,
      quantity: newItem.quantity,
      unitPrice: newItem.unitPrice,
      variantsPrice,
      subtotal,
      selectedVariants: newItem.selectedVariants,
      notes: newItem.notes || '',
    };

    setItems((prev) => [...prev, fullItem]);
    setIsCartOpen(true);
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(index);
      return;
    }
    setItems((prev) => {
      const copy = [...prev];
      const target = copy[index];
      if (target) {
        target.quantity = quantity;
        target.subtotal = (target.unitPrice + target.variantsPrice) * quantity;
      }
      return copy;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem('cafeorder_cart_items');
  };

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const taxAmount = Math.round(subtotal * 0.1);
  const total = subtotal + taxAmount;

  return (
    <CartContext.Provider
      value={{
        tableNumber,
        setTableNumber,
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItemsCount,
        subtotal,
        taxAmount,
        total,
        isCartOpen,
        setIsCartOpen,
        activeOrderId,
        setActiveOrderId,
        customerOrderHistory,
        addCustomerOrderHistory,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
