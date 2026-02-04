
import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { PortfolioItem, PriceAlert, Order } from '../types';
import { INITIAL_BALANCE } from '../constants';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  balance: number;
  portfolio: PortfolioItem[];
  watchlist: string[];
  alerts: PriceAlert[];
  orders: Order[];
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateBalance: (newBalance: number) => void;
  updatePortfolio: (newPortfolio: PortfolioItem[]) => void;
  toggleWatchlist: (stockId: string) => void;
  addAlert: (alert: Omit<PriceAlert, 'id' | 'triggered' | 'createdAt'>) => void;
  removeAlert: (id: string) => void;
  markAlertTriggered: (id: string) => void;
  clearTriggeredAlerts: () => void;
  addOrder: (order: Omit<Order, 'id' | 'timestamp'>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GUEST_KEY = 'zenith_user_data_guest';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper to load data from storage
  const loadData = (key: string) => {
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse stored data", e);
      }
    }
    return null;
  };

  const initialGuestData = loadData(GUEST_KEY) || {
    balance: INITIAL_BALANCE,
    portfolio: [],
    watchlist: ['1', '2', '3'],
    alerts: [],
    orders: []
  };

  const [balance, setBalance] = useState<number>(initialGuestData.balance);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(initialGuestData.portfolio);
  const [watchlist, setWatchlist] = useState<string[]>(initialGuestData.watchlist);
  const [alerts, setAlerts] = useState<PriceAlert[]>(initialGuestData.alerts);
  const [orders, setOrders] = useState<Order[]>(initialGuestData.orders);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        const data = loadData(`user_data_${user.uid}`);
        if (data) {
          setBalance(data.balance);
          setPortfolio(data.portfolio);
          setWatchlist(data.watchlist || []);
          setAlerts(data.alerts || []);
          setOrders(data.orders || []);
        } else {
          // New user: Save current (possibly migrated from guest) state
          const state = { balance, portfolio, watchlist, alerts, orders };
          localStorage.setItem(`user_data_${user.uid}`, JSON.stringify(state));
        }
      } else {
        // Logged out: Load guest data
        const data = loadData(GUEST_KEY);
        if (data) {
          setBalance(data.balance);
          setPortfolio(data.portfolio);
          setWatchlist(data.watchlist);
          setAlerts(data.alerts);
          setOrders(data.orders);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Persist state changes
  useEffect(() => {
    if (loading) return;
    const dataToSave = { balance, portfolio, watchlist, alerts, orders };
    const key = currentUser ? `user_data_${currentUser.uid}` : GUEST_KEY;
    localStorage.setItem(key, JSON.stringify(dataToSave));
  }, [balance, portfolio, watchlist, alerts, orders, currentUser, loading]);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const toggleWatchlist = (stockId: string) => {
    setWatchlist(prev => 
      prev.includes(stockId) 
        ? prev.filter(id => id !== stockId) 
        : [...prev, stockId]
    );
  };

  const addAlert = (alertData: Omit<PriceAlert, 'id' | 'triggered' | 'createdAt'>) => {
    const newAlert: PriceAlert = {
      ...alertData,
      id: Math.random().toString(36).substr(2, 9),
      triggered: false,
      createdAt: Date.now()
    };
    setAlerts(prev => [...prev, newAlert]);
  };

  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const markAlertTriggered = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, triggered: true } : a));
  };

  const clearTriggeredAlerts = () => {
    setAlerts(prev => prev.filter(a => !a.triggered));
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'timestamp'>) => {
    const newOrder: Order = {
      ...orderData,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    setOrders(prev => [newOrder, ...prev]);
  };

  const value = {
    currentUser,
    loading,
    balance,
    portfolio,
    watchlist,
    alerts,
    orders,
    loginWithGoogle,
    logout,
    updateBalance: setBalance,
    updatePortfolio: setPortfolio,
    toggleWatchlist,
    addAlert,
    removeAlert,
    markAlertTriggered,
    clearTriggeredAlerts,
    addOrder
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
