
import React, { createContext, useContext, useState, useEffect } from 'react';
import { PortfolioItem, PriceAlert, Order } from '../types';
import { INITIAL_BALANCE } from '../constants';

interface AuthContextType {
  loading: boolean;
  balance: number;
  portfolio: PortfolioItem[];
  watchlist: string[];
  alerts: PriceAlert[];
  orders: Order[];
  updateBalance: (newBalance: number) => void;
  updatePortfolio: (newPortfolio: PortfolioItem[]) => void;
  toggleWatchlist: (stockId: string) => void;
  addAlert: (alert: Omit<PriceAlert, 'id' | 'triggered' | 'createdAt'>) => void;
  removeAlert: (id: string) => void;
  markAlertTriggered: (id: string) => void;
  clearTriggeredAlerts: () => void;
  addOrder: (order: Omit<Order, 'id' | 'timestamp'>) => void;
  resetAccount: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'zenith_trade_terminal_data_v1';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);

  // Load initial data from local storage
  const loadStoredData = () => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse stored terminal data", e);
      }
    }
    return null;
  };

  const initialData = loadStoredData() || {
    balance: INITIAL_BALANCE,
    portfolio: [],
    watchlist: ['1', '2', '3', '6', '7'],
    alerts: [],
    orders: []
  };

  const [balance, setBalance] = useState<number>(initialData.balance);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(initialData.portfolio);
  const [watchlist, setWatchlist] = useState<string[]>(initialData.watchlist);
  const [alerts, setAlerts] = useState<PriceAlert[]>(initialData.alerts);
  const [orders, setOrders] = useState<Order[]>(initialData.orders);

  useEffect(() => {
    // Simulate initial terminal load
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Persist state changes to local storage automatically
  useEffect(() => {
    if (loading) return;
    const dataToSave = { balance, portfolio, watchlist, alerts, orders };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(dataToSave));
  }, [balance, portfolio, watchlist, alerts, orders, loading]);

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

  const resetAccount = () => {
    if (window.confirm("Are you sure you want to reset your local terminal? All history and portfolio data will be lost.")) {
      setBalance(INITIAL_BALANCE);
      setPortfolio([]);
      setWatchlist(['1', '2', '3', '6', '7']);
      setAlerts([]);
      setOrders([]);
    }
  };

  const value = {
    loading,
    balance,
    portfolio,
    watchlist,
    alerts,
    orders,
    updateBalance: setBalance,
    updatePortfolio: setPortfolio,
    toggleWatchlist,
    addAlert,
    removeAlert,
    markAlertTriggered,
    clearTriggeredAlerts,
    addOrder,
    resetAccount
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
