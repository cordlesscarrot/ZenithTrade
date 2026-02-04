
export interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  category: 'Stock' | 'Real Estate' | 'Global';
  history: { time: string; price: number }[];
}

export interface PortfolioItem {
  stockId: string;
  symbol: string;
  quantity: number;
  averagePrice: number;
}

export interface Order {
  id: string;
  stockId: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  timestamp: number;
}

export interface PriceAlert {
  id: string;
  stockId: string;
  symbol: string;
  targetPrice: number;
  direction: 'above' | 'below';
  triggered: boolean;
  createdAt: number;
  // Auto-trade fields
  isAuto: boolean;
  autoType?: 'BUY' | 'SELL';
  autoQty?: number;
}

export interface RealEstateEntry {
  id: string;
  area: string;
  price2025: number;
  price2026: number;
  trend: string;
}

export interface GoldRates {
  karat24: number;
  karat22: number;
  lastUpdated: Date;
}

export interface NewsItem {
  id: string;
  title: string;
  category: 'Stock' | 'Real Estate' | 'Global';
  time: string;
  summary: string;
}

export enum NavTab {
  DASHBOARD = 'Dashboard',
  PORTFOLIO = 'Portfolio',
  ORDERS = 'Orders',
  REAL_ESTATE = 'Real Estate',
  NEWS = 'News'
}

export enum ConnectionStatus {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR'
}

export type SocketMessage = 
  | { type: 'STOCK_UPDATE'; data: { id: string; price: number; change: number; changePercent: number; time: string }[] }
  | { type: 'GOLD_UPDATE'; data: { karat24: number; karat22: number } }
  | { type: 'AUTH_SUCCESS'; data: { status: string } };
