
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { NavTab, Stock, PortfolioItem, GoldRates, PriceAlert, NewsItem, ConnectionStatus, SocketMessage } from './types.ts';
import { INITIAL_STOCKS, MOCK_NEWS, MOCK_REAL_ESTATE } from './constants.ts';
import Dashboard from './components/Dashboard.tsx';
import PaperTrading from './components/PaperTrading.tsx';
import RealEstate from './components/RealEstate.tsx';
import NewsFeed from './components/NewsFeed.tsx';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import PortfolioView from './components/PortfolioView.tsx';
import { useAuth } from './contexts/AuthContext.tsx';
import { Bell, X, BellRing, Zap, ShieldCheck } from 'lucide-react';
import { marketSocket } from './services/MarketSocket.ts';

const App: React.FC = () => {
  const { balance, portfolio, alerts, orders, updateBalance, updatePortfolio, markAlertTriggered, addOrder } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>(NavTab.DASHBOARD);
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS);
  const [connStatus, setConnStatus] = useState<ConnectionStatus>(ConnectionStatus.CONNECTING);
  const [notifications, setNotifications] = useState<(PriceAlert & { isExecution?: boolean })[]>([]);
  const [newsFilter, setNewsFilter] = useState<NewsItem['category'] | 'ALL'>('ALL');
  const [selectedStockId, setSelectedStockId] = useState<string | undefined>();
  const [goldRates, setGoldRates] = useState<GoldRates>({
    karat24: 6250,
    karat22: 5730,
    lastUpdated: new Date()
  });

  const activeStock = useMemo(() => 
    stocks.find(s => s.id === selectedStockId), 
    [selectedStockId, stocks]
  );

  // Core Buy/Sell Logic reused for Auto-Execution
  const handleBuy = useCallback((stockId: string, quantity: number, overridePrice?: number) => {
    const stock = stocks.find(s => s.id === stockId);
    if (!stock) return;
    const price = overridePrice || stock.price;
    const totalCost = price * quantity;
    if (balance < totalCost) return false;

    updateBalance(balance - totalCost);
    const existingIdx = portfolio.findIndex(item => item.stockId === stockId);
    if (existingIdx >= 0) {
      const newPortfolio = [...portfolio];
      const item = newPortfolio[existingIdx];
      const newTotalQty = item.quantity + quantity;
      const newAvgPrice = (item.averagePrice * item.quantity + price * quantity) / newTotalQty;
      newPortfolio[existingIdx] = { ...item, quantity: newTotalQty, averagePrice: newAvgPrice };
      updatePortfolio(newPortfolio);
    } else {
      updatePortfolio([...portfolio, { stockId, symbol: stock.symbol, quantity, averagePrice: price }]);
    }
    
    addOrder({
      stockId,
      symbol: stock.symbol,
      type: 'BUY',
      quantity,
      price: price
    });
    return true;
  }, [stocks, balance, portfolio, updateBalance, updatePortfolio, addOrder]);

  const handleSell = useCallback((stockId: string, quantity: number, overridePrice?: number) => {
    const stock = stocks.find(s => s.id === stockId);
    if (!stock) return;
    const price = overridePrice || stock.price;
    const existingIdx = portfolio.findIndex(item => item.stockId === stockId);
    if (existingIdx < 0 || portfolio[existingIdx].quantity < quantity) return false;

    updateBalance(balance + price * quantity);
    const newPortfolio = [...portfolio];
    const item = newPortfolio[existingIdx];
    if (item.quantity === quantity) {
      updatePortfolio(portfolio.filter(p => p.stockId !== stockId));
    } else {
      newPortfolio[existingIdx] = { ...item, quantity: item.quantity - quantity };
      updatePortfolio(newPortfolio);
    }

    addOrder({
      stockId,
      symbol: stock.symbol,
      type: 'SELL',
      quantity,
      price: price
    });
    return true;
  }, [stocks, balance, portfolio, updateBalance, updatePortfolio, addOrder]);

  useEffect(() => {
    const onOpen = () => setConnStatus(ConnectionStatus.CONNECTED);
    const onClose = () => setConnStatus(ConnectionStatus.DISCONNECTED);
    const onError = () => setConnStatus(ConnectionStatus.ERROR);

    const onMessage = (event: MessageEvent) => {
      const msg: SocketMessage = JSON.parse(event.data);

      if (msg.type === 'STOCK_UPDATE') {
        setStocks(prevStocks => {
          return prevStocks.map(stock => {
            const update = msg.data.find((u: any) => u.id === stock.id);
            if (!update) return stock;

            const delta = (update as any).deltaFactor || 0;
            const newPrice = parseFloat((stock.price * (1 + delta)).toFixed(2));
            const newHistory = [...stock.history.slice(-19), { time: update.time, price: newPrice }];

            // Alert Monitoring Logic
            const activeAlerts = alerts.filter(a => a.stockId === stock.id && !a.triggered);
            activeAlerts.forEach(alert => {
              const isTriggered = alert.direction === 'above' 
                ? newPrice >= alert.targetPrice 
                : newPrice <= alert.targetPrice;
              
              if (isTriggered) {
                markAlertTriggered(alert.id);
                
                // Handle Auto Execution
                let executionSuccess = false;
                if (alert.isAuto && alert.autoType && alert.autoQty) {
                  if (alert.autoType === 'BUY') {
                    executionSuccess = handleBuy(alert.stockId, alert.autoQty, newPrice) || false;
                  } else {
                    executionSuccess = handleSell(alert.stockId, alert.autoQty, newPrice) || false;
                  }
                }

                setNotifications(prev => [...prev, { ...alert, triggered: true, isExecution: executionSuccess }]);
              }
            });

            return {
              ...stock,
              price: newPrice,
              change: parseFloat((newPrice - stock.history[0].price).toFixed(2)),
              changePercent: parseFloat(((newPrice / stock.history[0].price - 1) * 100).toFixed(2)),
              history: newHistory
            };
          });
        });
      }

      if (msg.type === 'GOLD_UPDATE') {
        setGoldRates(prev => ({
          ...prev,
          karat24: parseFloat((prev.karat24 + msg.data.karat24).toFixed(2)),
          karat22: parseFloat((prev.karat22 + msg.data.karat22).toFixed(2)),
          lastUpdated: new Date()
        }));
      }
    };

    marketSocket.addEventListener('open', onOpen);
    marketSocket.addEventListener('close', onClose);
    marketSocket.addEventListener('message', onMessage);
    marketSocket.addEventListener('error', onError);

    if (marketSocket.readyState === 1) setConnStatus(ConnectionStatus.CONNECTED);

    return () => {
      marketSocket.removeEventListener('open', onOpen);
      marketSocket.removeEventListener('close', onClose);
      marketSocket.removeEventListener('message', onMessage);
      marketSocket.removeEventListener('error', onError);
    };
  }, [alerts, markAlertTriggered, handleBuy, handleSell]);

  const handleNavigateToNews = (category: NewsItem['category']) => {
    setNewsFilter(category);
    setActiveTab(NavTab.NEWS);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const renderContent = () => {
    switch (activeTab) {
      case NavTab.DASHBOARD:
        return <Dashboard balance={balance} portfolio={portfolio} stocks={stocks} goldRates={goldRates} setActiveTab={setActiveTab} />;
      case NavTab.PORTFOLIO:
        return <PortfolioView stocks={stocks} portfolio={portfolio} />;
      case NavTab.ORDERS:
        return <PaperTrading 
          balance={balance} 
          portfolio={portfolio} 
          stocks={stocks} 
          orders={orders} 
          onBuy={handleBuy} 
          onSell={handleSell} 
          onNavigateToNews={handleNavigateToNews} 
          onStockSelect={setSelectedStockId}
        />;
      case NavTab.REAL_ESTATE:
        return <RealEstate data={MOCK_REAL_ESTATE} />;
      case NavTab.NEWS:
        return <NewsFeed news={MOCK_NEWS} activeCategory={newsFilter} setActiveCategory={setNewsFilter} />;
      default:
        return <Dashboard balance={balance} portfolio={portfolio} stocks={stocks} goldRates={goldRates} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-navy-950 overflow-hidden relative">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          connectionStatus={connStatus} 
          stocks={stocks} 
          portfolio={portfolio} 
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto pb-12">
            {renderContent()}
          </div>
        </main>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-navy-900/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-navy-800 shadow-xl pointer-events-none">
           <ShieldCheck size={12} className="text-growth" />
           <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none">Local Terminal Data Encryption: ACTIVE</span>
        </div>
      </div>

      <div className="absolute top-20 right-8 z-50 flex flex-col gap-3 w-80 pointer-events-none">
        {notifications.map(note => (
          <div key={note.id} className={`pointer-events-auto bg-navy-900 border-l-4 shadow-2xl rounded-xl p-4 flex gap-4 animate-in slide-in-from-right duration-300 ${note.isExecution ? 'border-growth' : 'border-yellow-500'}`}>
             <div className={`p-2 rounded-lg h-fit ${note.isExecution ? 'bg-growth/20 text-growth' : 'bg-yellow-500/20 text-yellow-500'}`}>
                {note.isExecution ? <Zap size={20} /> : <BellRing size={20} />}
             </div>
             <div className="flex-1">
                <div className="flex justify-between items-start">
                   <h5 className="font-bold text-sm">
                     {note.isExecution ? 'Auto-Trade Executed!' : 'Price Alert Triggered!'}
                   </h5>
                   <button onClick={() => removeNotification(note.id)} className="text-gray-500 hover:text-white">
                      <X size={14} />
                   </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                   {note.isExecution 
                     ? `Auto-${note.autoType} of ${note.autoQty} ${note.symbol} at market price.`
                     : `${note.symbol} reached your target of ₹${note.targetPrice}`}
                </p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
