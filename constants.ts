
import { Stock, RealEstateEntry, NewsItem } from './types.ts';

const generateMockHistory = (basePrice: number) => {
  return Array.from({ length: 20 }, (_, i) => ({
    time: `${9 + Math.floor(i/2)}:${(i % 2) * 30}`,
    price: basePrice + (Math.random() - 0.5) * (basePrice * 0.05)
  }));
};

export const INITIAL_STOCKS: Stock[] = [
  // --- Indian Blue Chips (Groww Favorites) ---
  { id: '1', symbol: 'RELIANCE', name: 'Reliance Industries', price: 2942.50, change: 12.4, changePercent: 0.42, category: 'Stock', history: generateMockHistory(2942) },
  { id: '2', symbol: 'TCS', name: 'Tata Consultancy Services', price: 3980.10, change: -45.2, changePercent: -1.12, category: 'Stock', history: generateMockHistory(3980) },
  { id: '3', symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', price: 1452.30, change: 5.8, changePercent: 0.40, category: 'Stock', history: generateMockHistory(1452) },
  { id: '4', symbol: 'INFY', name: 'Infosys Limited', price: 1530.00, change: 22.1, changePercent: 1.46, category: 'Stock', history: generateMockHistory(1530) },
  { id: '5', symbol: 'TATAMOTORS', name: 'Tata Motors Limited', price: 980.45, change: 15.30, changePercent: 1.58, category: 'Stock', history: generateMockHistory(980) },
  { id: '8', symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', price: 1085.20, change: -2.40, changePercent: -0.22, category: 'Stock', history: generateMockHistory(1085) },
  { id: '9', symbol: 'SBIN', name: 'State Bank of India', price: 772.15, change: 8.90, changePercent: 1.17, category: 'Stock', history: generateMockHistory(772) },
  { id: '10', symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', price: 1210.00, change: 4.50, changePercent: 0.37, category: 'Stock', history: generateMockHistory(1210) },
  { id: '31', symbol: 'ITC', name: 'ITC Limited', price: 425.30, change: 1.20, changePercent: 0.28, category: 'Stock', history: generateMockHistory(425) },
  { id: '32', symbol: 'HINDUNILVR', name: 'Hindustan Unilever', price: 2340.00, change: -12.40, changePercent: -0.53, category: 'Stock', history: generateMockHistory(2340) },
  
  // --- High Growth / Trending (Groww Popular) ---
  { id: '11', symbol: 'ZOMATO', name: 'Zomato Ltd', price: 184.25, change: -2.3, changePercent: -1.23, category: 'Stock', history: generateMockHistory(184) },
  { id: '12', symbol: 'IRFC', name: 'Indian Railway Finance Corp', price: 173.40, change: 1.20, changePercent: 0.70, category: 'Stock', history: generateMockHistory(173) },
  { id: '13', symbol: 'ADANIENT', name: 'Adani Enterprises', price: 3240.00, change: -110.00, changePercent: -3.28, category: 'Stock', history: generateMockHistory(3240) },
  { id: '14', symbol: 'JIOFIN', name: 'Jio Financial Services', price: 345.10, change: 12.15, changePercent: 3.65, category: 'Stock', history: generateMockHistory(345) },
  { id: '15', symbol: 'PAYTM', name: 'One 97 Communications', price: 412.00, change: -5.40, changePercent: -1.29, category: 'Stock', history: generateMockHistory(412) },
  { id: '33', symbol: 'SUZLON', name: 'Suzlon Energy Ltd', price: 42.10, change: 1.20, changePercent: 2.93, category: 'Stock', history: generateMockHistory(42) },
  { id: '34', symbol: 'NYKAA', name: 'FSN E-Commerce (Nykaa)', price: 158.40, change: -2.10, changePercent: -1.31, category: 'Stock', history: generateMockHistory(158) },

  // --- Global Tech (World Stocks) ---
  { id: '6', symbol: 'AAPL', name: 'Apple Inc.', price: 189.45, change: 1.25, changePercent: 0.66, category: 'Global', history: generateMockHistory(189) },
  { id: '7', symbol: 'TSLA', name: 'Tesla Inc.', price: 172.50, change: -5.40, changePercent: -3.03, category: 'Global', history: generateMockHistory(172) },
  { id: '16', symbol: 'NVDA', name: 'NVIDIA Corporation', price: 890.15, change: 42.30, changePercent: 4.98, category: 'Global', history: generateMockHistory(890) },
  { id: '17', symbol: 'MSFT', name: 'Microsoft Corp', price: 420.20, change: 2.15, changePercent: 0.51, category: 'Global', history: generateMockHistory(420) },
  { id: '18', symbol: 'GOOGL', name: 'Alphabet Inc.', price: 154.30, change: -0.80, changePercent: -0.52, category: 'Global', history: generateMockHistory(154) },
  { id: '19', symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.50, change: 3.40, changePercent: 1.94, category: 'Global', history: generateMockHistory(178) },
  { id: '20', symbol: 'META', name: 'Meta Platforms Inc.', price: 495.10, change: -12.40, changePercent: -2.44, category: 'Global', history: generateMockHistory(495) },
  { id: '21', symbol: 'AMD', name: 'Advanced Micro Devices', price: 190.40, change: 5.60, changePercent: 3.03, category: 'Global', history: generateMockHistory(190) },
  { id: '22', symbol: 'NFLX', name: 'Netflix Inc.', price: 610.00, change: 1.20, changePercent: 0.20, category: 'Global', history: generateMockHistory(610) },

  // --- Global Diversified ---
  { id: '23', symbol: 'TSM', name: 'Taiwan Semiconductor', price: 140.20, change: 4.50, changePercent: 3.32, category: 'Global', history: generateMockHistory(140) },
  { id: '24', symbol: 'ASML', name: 'ASML Holding', price: 950.00, change: -15.40, changePercent: -1.60, category: 'Global', history: generateMockHistory(950) },
  { id: '25', symbol: 'BABA', name: 'Alibaba Group', price: 72.40, change: -1.10, changePercent: -1.50, category: 'Global', history: generateMockHistory(72) },
  { id: '26', symbol: 'BRK.B', name: 'Berkshire Hathaway', price: 410.50, change: 2.30, changePercent: 0.56, category: 'Global', history: generateMockHistory(410) },
  { id: '27', symbol: 'LVMH', name: 'LVMH Moet Hennessy', price: 820.00, change: 12.00, changePercent: 1.48, category: 'Global', history: generateMockHistory(820) },
];

export const MOCK_REAL_ESTATE: RealEstateEntry[] = [
  { id: 're1', area: 'Sector 15', price2025: 4500, price2026: 5200, trend: '+15.5%' },
  { id: 're2', area: 'Green Valley', price2025: 8000, price2026: 8900, trend: '+11.2%' },
  { id: 're3', area: 'Downtown Heights', price2025: 12500, price2026: 14200, trend: '+13.6%' },
  { id: 're4', area: 'Silicon Suburbs', price2025: 6200, price2026: 7800, trend: '+25.8%' },
  { id: 're5', area: 'Palm Residency', price2025: 5500, price2026: 6100, trend: '+10.9%' },
  { id: 're6', area: 'Eco Park South', price2025: 3800, price2026: 4450, trend: '+17.1%' },
];

export const MOCK_NEWS: NewsItem[] = [
  { 
    id: 'n1', 
    title: 'Nifty 50 Hits All-Time High Amid Global Bull Run', 
    category: 'Stock', 
    time: '2h ago', 
    summary: 'The Indian stock market index Nifty 50 touched a historic milestone today as banking stocks led the rally.' 
  },
  { 
    id: 'n2', 
    title: 'Real Estate Prices in Tech Hubs Set to Surge 20% in 2026', 
    category: 'Real Estate', 
    time: '5h ago', 
    summary: 'Analysts predict a significant appreciation in land value near upcoming metro corridors and IT parks.' 
  },
  { 
    id: 'n3', 
    title: 'Gold Imports Rise as Festive Season Approaches', 
    category: 'Global', 
    time: '1d ago', 
    summary: 'Domestic demand for gold sees a 15% uptick, leading to tighter spreads in the local bullion market.' 
  }
];

export const INITIAL_BALANCE = 10000;
