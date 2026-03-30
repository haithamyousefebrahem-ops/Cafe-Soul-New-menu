import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MenuItem, Category, CartItem, Settings, OrderType } from '../types';
import { initialCategories, initialMenuItems, initialSettings } from '../data/initialData';

interface AppContextType {
  // Menu
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  
  // Cart
  cart: CartItem[];
  addToCart: (item: MenuItem, quantity: number, notes: string) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Order
  orderType: OrderType;
  setOrderType: React.Dispatch<React.SetStateAction<OrderType>>;
  selectedDeliveryZone: string;
  setSelectedDeliveryZone: React.Dispatch<React.SetStateAction<string>>;
  
  // Settings
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  
  // Auth
  isAdmin: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  
  // Helpers
  getItemPrice: (item: MenuItem) => number;
  getCartTotal: () => number;
  getDeliveryPrice: () => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('menuItems');
    return saved ? JSON.parse(saved) : initialMenuItems;
  });
  
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : initialCategories;
  });
  
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('settings');
    return saved ? JSON.parse(saved) : initialSettings;
  });
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('pickup');
  const [selectedDeliveryZone, setSelectedDeliveryZone] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('isAdmin') === 'true';
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [settings]);

  const addToCart = (item: MenuItem, quantity: number, notes: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => 
          i.id === item.id 
            ? { ...i, quantity: i.quantity + quantity, notes: notes || i.notes }
            : i
        );
      }
      return [...prev, { ...item, quantity, notes }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
  };

  const clearCart = () => setCart([]);

  const getItemPrice = (item: MenuItem) => {
    return orderType === 'dine-in' ? item.tablePrice : item.price;
  };

  const getDeliveryPrice = () => {
    if (orderType !== 'delivery') return 0;
    const zone = settings.deliveryZones.find(z => z.id === selectedDeliveryZone);
    return zone ? zone.price : 0;
  };

  const getCartTotal = () => {
    const itemsTotal = cart.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);
    return itemsTotal + getDeliveryPrice();
  };

  const login = (password: string) => {
    if (password === settings.adminPassword) {
      setIsAdmin(true);
      localStorage.setItem('isAdmin', 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
    localStorage.removeItem('isAdmin');
  };

  return (
    <AppContext.Provider value={{
      menuItems,
      setMenuItems,
      categories,
      setCategories,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      orderType,
      setOrderType,
      selectedDeliveryZone,
      setSelectedDeliveryZone,
      settings,
      setSettings,
      isAdmin,
      login,
      logout,
      getItemPrice,
      getCartTotal,
      getDeliveryPrice,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
