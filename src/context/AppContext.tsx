'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  product: string; // Product ID
  name: string;
  price: number;
  image: string;
  qty: number;
  countInStock: number;
}

export interface UserState {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

interface AppContextType {
  user: UserState | null;
  cart: CartItem[];
  loading: boolean;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  setUserState: (user: UserState | null) => void;
  logoutUser: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize state from localStorage
  useEffect(() => {
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }

    checkAuth();
  }, []);

  // Sync cart to localStorage
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: CartItem) => {
    const existItem = cart.find((x) => x.product === item.product);

    if (existItem) {
      const updatedCart = cart.map((x) =>
        x.product === item.product ? { ...x, qty: Math.min(x.countInStock, x.qty + item.qty) } : x
      );
      saveCart(updatedCart);
    } else {
      saveCart([...cart, item]);
    }
  };

  const removeFromCart = (productId: string) => {
    saveCart(cart.filter((x) => x.product !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    saveCart(
      cart.map((x) => (x.product === productId ? { ...x, qty: Math.max(1, Math.min(x.countInStock, qty)) } : x))
    );
  };

  const clearCart = () => {
    saveCart([]);
  };

  const setUserState = (u: UserState | null) => {
    setUser(u);
  };

  const logoutUser = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      clearCart();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        cart,
        loading,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        setUserState,
        logoutUser,
        checkAuth,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
