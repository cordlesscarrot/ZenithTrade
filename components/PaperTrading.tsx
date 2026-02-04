
import React, { useState, useEffect, useRef } from 'react';
import { Stock, PortfolioItem, NewsItem, Order } from '../types.ts';
import MainChart from './MainChart.tsx';
// Added Activity to the lucide-react imports
import { Target, Star, Filter, SearchX, Bell, X, History, Search, Zap, Repeat, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';

interface PaperTradingProps {
  balance: number;
  portfolio: PortfolioItem[];
  stocks: Stock[];
  orders: Order[];
  onBuy: (stockId: string, quantity: number) => void;
  onSell: (stockId: string, quantity: number) => void;
  onNavigateToNews: (category: NewsItem['category']) => void;
  onStockSelect?: (stockId: string) => void;
}

const PaperTrading: React.FC<PaperTradingProps> = ({ balance, portfolio, stocks, orders, onBuy, onSell, onNavigateToNews, onStockSelect }) => {
  const { watchlist, toggleWatchlist, alerts, addAlert, removeAlert } = useAuth();
  const [selectedStockId, setSelectedStockId] = useState<string>(stocks[0].id);
  const [symbolInput, setSymbolInput] = useState<string>(stocks[0].symbol);
  const [marketSearch, setMarketSearch] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [alertPrice, setAlertPrice] = useState<number>(0);
  const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY');
  const [showWatchlistOnly, setShowWatchlistOnly] = useState<boolean>(false);
  
  // Auto-Trade Local State
  const [isAutoAlert, setIsAutoAlert] = useState<boolean>(false);
  const [autoType, setAutoType] = useState<'BUY' | 'SELL'>('BUY');
  const [autoQty, setAutoQty] = useState<number>(1);

  const lastSelectedStockId = useRef<string>(stocks[0].id);

  const selectedStock = stocks.find(s => s.id === selectedStockId) || stocks[0];
  const position = portfolio.find(p => p.stockId === selectedStock.id);

  useEffect(() => {
    const stock = stocks.find(s => s.id === selectedStockId);
    if (stock) {
      setSymbolInput(stock.symbol);
      if (lastSelectedStockId.current !== selectedStockId) {
        setAlertPrice(Math.round(stock.price));
        lastSelectedStockId.current = selectedStockId;
      }
      if (onStockSelect) onStockSelect(stock.id);
    }
  }, [selectedStockId, stocks, onStockSelect]);

  const handleSymbolChange = (val: string) => {
    const upperVal = val.toUpperCase();
    setSymbolInput(upperVal);
    const matchedStock = stocks.find(s => s.symbol === upperVal);
    if (matchedStock) {
      setSelectedStockId(matchedStock.id);
    }
  };

  const isSymbolValid = stocks.some(s => s.symbol === symbolInput);

  const handleAddAlert = () => {
    if (!isSymbolValid) return;
    addAlert({
      stockId: selectedStock.id,
      symbol: selectedStock.symbol,
      targetPrice: alertPrice,
      direction: alertPrice >= selectedStock.price ? 'above' : 'below',
      isAuto: isAutoAlert,
      autoType: isAutoAlert ? autoType : undefined,
      autoQty: isAutoAlert ? autoQty : undefined
    });
    // Reset auto trade UI
    setIsAutoAlert(false);
  };

  const baseStocks = showWatchlistOnly 
    ? stocks.filter(s => watchlist.includes(s.id))
    : stocks;

  const displayedStocks = baseStocks.filter(s => 
    s.symbol.toLowerCase().includes(marketSearch.toLowerCase()) ||
    s.name.toLowerCase().includes(marketSearch.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 animate-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-navy-900 border border-navy-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[500px] sm:h-[650px]">
          <div className="p-4 sm:p-6 border-b border-navy-800 bg-navy-950/20 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-3">
                <Target size={18} className="text-growth" />
                {showWatchlistOnly ? 'Watchlist' : 'Markets'}
              </h3>
              <button 
                onClick={() => setShowWatchlistOnly(!showWatchlistOnly)}
                className={`p-2 rounded-xl transition-all ${showWatchlistOnly ? 'bg-growth/20 text-growth' : 'bg-navy-800 text-gray-500 hover:text-white'}`}
              >
                <Filter size={16} />
              </button>
            </div>
            <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
               <input 
                 type="text" 
                 placeholder="Search global stocks..." 
                 value={marketSearch}
                 onChange={(e) => setMarketSearch(e.target.value)}
                 className="w-full bg-navy-950 border border-navy-800 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-growth"
               />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-navy-800">
            {displayedStocks.length > 0 ? displayedStocks.map(stock => {
              const isWatched = watchlist.includes(stock.id);
              return (
                <div 
                  key={stock.id} 
                  onClick={() => setSelectedStockId(stock.id)}
                  className={`group p-4 sm:p-5 flex justify-between items-center cursor-pointer transition-all relative ${
                    selectedStockId === stock.id ? 'bg-growth/5 border-l-4 border-growth' : 'hover:bg-navy-800/30'
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(stock.id);
                      }}
                      className={`transition-colors shrink-0 ${isWatched ? 'text-yellow-500' : 'text-gray-700 hover:text-gray-400'}`}
                    >
                      <Star size={16} fill={isWatched ? "currentColor" : "none"} />
                    </button>
                    <div className="overflow-hidden">
                      <div className="flex items-center gap-2">
                        <p className="font-bold tracking-tight text-sm sm:text-base truncate">{stock.symbol}</p>
                        <span className={`text-[8px] px-1 rounded font-black border ${stock.category === 'Global' ? 'text-blue-400 border-blue-400/20' : 'text-gray-500 border-gray-500/20'}`}>{stock.category === 'Global' ? 'GLBL' : 'IND'}</span>
                      </div>
                      <p className="text-[9px] sm:text-[10px] text-gray-500 font-medium uppercase tracking-widest truncate">{stock.name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold mono text-xs sm:text-sm">₹{stock.price.toLocaleString()}</p>
                    <p className={`text-[9px] sm:text-[10px] font-bold ${stock.change >= 0 ? 'text-growth' : 'text-danger'}`}>
                      {stock.change >= 0 ? '+' : ''}{stock.changePercent}%
                    </p>
                  </div>
                </div>
              );
            }) : (
              <div className="p-10 text-center space-y-3 opacity-30">
                <SearchX size={32} className="mx-auto" />
                <p className="text-xs font-bold uppercase tracking-widest">No assets found</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-800 rounded-3xl overflow-hidden shadow-xl">
           <div className="p-4 border-b border-navy-800 bg-navy-950/30 flex justify-between items-center">
             <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <Bell size={14} /> Monitors
             </h4>
             <span className="text-[10px] font-bold text-growth mono">{alerts.filter(a => !a.triggered).length}</span>
           </div>
           <div className="p-4 max-h-[150px] overflow-y-auto space-y-2">
              {alerts.filter(a => !a.triggered).length > 0 ? alerts.filter(a => !a.triggered).map(alert => (
                <div key={alert.id} className="flex justify-between items-center text-[10px] bg-navy-950 p-2 rounded-lg border border-navy-800">
                   <div className="flex items-center gap-2">
                      <span className="font-bold">{alert.symbol}</span>
                      <span className="text-gray-500">{alert.direction === 'above' ? '≥' : '≤'} ₹{alert.targetPrice}</span>
                      {alert.isAuto && (
                        <span className="flex items-center gap-1 bg-growth/20 text-growth px-1.5 rounded uppercase font-black text-[8px]">
                          <Zap size={8} /> Auto {alert.autoType}
                        </span>
                      )}
                   </div>
                   <button onClick={() => removeAlert(alert.id)} className="text-gray-600 hover:text-danger">
                      <X size={10} />
                   </button>
                </div>
              )) : (
                <p className="text-[10px] text-gray-600 italic text-center py-2">No active monitors</p>
              )}
           </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6 sm:space-y-8">
        <div className="bg-navy-900 border border-navy-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative min-h-[300px]">
          {!isSymbolValid && (
            <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-3xl p-8 text-center">
               <SearchX size={32} className="text-danger mb-4" />
               <h4 className="text-lg font-bold">Invalid Symbol</h4>
               <p className="text-xs text-gray-500 mt-1">Search for a ticker in the market list to select it.</p>
            </div>
          )}
          <MainChart stock={selectedStock} />
        </div>

        <div className="bg-navy-900 border border-navy-800 rounded-3xl p-6 sm:p-8 shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
          <div className="space-y-4 sm:space-y-6">
            <div className="flex bg-navy-950 p-1 rounded-2xl border border-navy-800">
              <button onClick={() => setOrderType('BUY')} className={`flex-1 py-3 text-[10px] sm:text-xs font-bold rounded-xl transition-all ${orderType === 'BUY' ? 'bg-growth text-navy-950 shadow-lg' : 'text-gray-500'}`}>LONG</button>
              <button onClick={() => setOrderType('SELL')} className={`flex-1 py-3 text-[10px] font-bold rounded-xl transition-all ${orderType === 'SELL' ? 'bg-danger text-white shadow-lg' : 'text-gray-500'}`}>SHORT</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">Symbol</label>
                  <input type="text" value={symbolInput} onChange={(e) => handleSymbolChange(e.target.value)} className="w-full bg-navy-950 border border-navy-800 rounded-xl px-4 py-2.5 text-sm font-bold mono focus:outline-none focus:border-growth transition-all" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">Qty</label>
                  <input type="number" min="1" value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} className="w-full bg-navy-950 border border-navy-800 rounded-xl px-4 py-2.5 text-sm font-bold mono focus:outline-none focus:border-growth transition-all" />
                </div>
              </div>
              <div className="bg-navy-950/50 p-4 rounded-2xl border border-navy-800">
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-400">Required</span>
                    <span className="text-lg font-bold mono text-growth">₹{(selectedStock.price * qty).toLocaleString()}</span>
                 </div>
              </div>
              <button 
                onClick={() => orderType === 'BUY' ? onBuy(selectedStock.id, qty) : onSell(selectedStock.id, qty)}
                disabled={!isSymbolValid}
                className={`w-full py-3 sm:py-4 rounded-xl font-bold text-xs sm:text-sm tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-50 ${orderType === 'BUY' ? 'bg-growth text-navy-950' : 'bg-danger text-white'}`}
              >
                EXECUTE {orderType}
              </button>
            </div>
          </div>
          
          <div className="flex flex-col gap-6">
            <div className={`p-6 bg-navy-950/40 rounded-3xl border transition-all duration-300 ${isAutoAlert ? 'border-growth/50 shadow-[0_0_20px_rgba(34,197,94,0.1)]' : 'border-navy-800'}`}>
              <div className="flex justify-between items-center mb-4">
                 <h5 className="font-bold text-[10px] text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Bell size={14} className={isAutoAlert ? 'text-growth' : ''} /> Smart Alert
                 </h5>
                 <div className="flex items-center gap-2 bg-navy-900 px-2 py-1 rounded-lg">
                    <span className="text-[8px] font-black text-gray-500 uppercase">Auto Trade</span>
                    <button 
                      onClick={() => setIsAutoAlert(!isAutoAlert)}
                      className={`w-8 h-4 rounded-full relative transition-colors ${isAutoAlert ? 'bg-growth' : 'bg-gray-700'}`}
                    >
                      <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${isAutoAlert ? 'right-0.5' : 'left-0.5'}`}></div>
                    </button>
                 </div>
              </div>

              <div className="space-y-4">
                 <div>
                    <label className="text-[9px] font-bold text-gray-600 uppercase mb-1.5 block">Target Price (₹)</label>
                    <input 
                      type="number" 
                      value={alertPrice} 
                      onChange={(e) => setAlertPrice(parseFloat(e.target.value) || 0)} 
                      className="w-full bg-navy-950 border border-navy-800 rounded-xl px-4 py-2 text-xs font-bold mono focus:border-growth outline-none" 
                    />
                 </div>

                 {isAutoAlert && (
                   <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-top-2">
                      <div>
                         <label className="text-[9px] font-bold text-gray-600 uppercase mb-1.5 block">Mode</label>
                         <div className="flex bg-navy-950 rounded-lg p-1 border border-navy-800">
                            <button 
                              onClick={() => setAutoType('BUY')}
                              className={`flex-1 py-1 text-[9px] font-black rounded ${autoType === 'BUY' ? 'bg-growth text-navy-950' : 'text-gray-500'}`}
                            >BUY</button>
                            <button 
                              onClick={() => setAutoType('SELL')}
                              className={`flex-1 py-1 text-[9px] font-black rounded ${autoType === 'SELL' ? 'bg-danger text-white' : 'text-gray-500'}`}
                            >SELL</button>
                         </div>
                      </div>
                      <div>
                         <label className="text-[9px] font-bold text-gray-600 uppercase mb-1.5 block">Quantity</label>
                         <input 
                            type="number" 
                            value={autoQty} 
                            onChange={(e) => setAutoQty(Math.max(1, parseInt(e.target.value) || 1))} 
                            className="w-full bg-navy-950 border border-navy-800 rounded-lg px-3 py-2 text-xs font-bold mono focus:border-growth outline-none" 
                         />
                      </div>
                   </div>
                 )}

                 <button 
                  onClick={handleAddAlert} 
                  className={`w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${isAutoAlert ? 'bg-growth text-navy-950' : 'bg-navy-800 text-white hover:bg-navy-700'}`}
                 >
                   {isAutoAlert ? 'Set Auto-Execution' : 'Set Price Alert'}
                 </button>
              </div>
            </div>

            <div className="p-6 bg-navy-950/30 rounded-3xl border border-navy-800 flex-1">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <Repeat size={12} /> Active Position
                  </p>
                </div>
                {position ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-2xl font-bold">{position.quantity} <span className="text-[10px] text-gray-500 font-black">SHARES</span></span>
                      <div className="text-right">
                        <p className="text-[9px] text-gray-500 font-bold uppercase">Unrealized P/L</p>
                        <span className={`text-sm font-bold mono ${(selectedStock.price - position.averagePrice) >= 0 ? 'text-growth' : 'text-danger'}`}>
                          { (selectedStock.price - position.averagePrice) >= 0 ? '+' : '' }
                          ₹{((selectedStock.price - position.averagePrice) * position.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-navy-900 h-1.5 rounded-full overflow-hidden">
                       <div className={`h-full rounded-full transition-all duration-500 ${selectedStock.change >= 0 ? 'bg-growth' : 'bg-danger'}`} style={{ width: '100%' }}></div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 opacity-30">
                    <Activity className="mb-2" size={24} />
                    <p className="text-[10px] text-gray-600 italic font-bold uppercase">No position held</p>
                  </div>
                )}
            </div>
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-4 sm:p-6 border-b border-navy-800 flex items-center justify-between bg-navy-950/20">
            <div className="flex items-center gap-3">
              <History className="text-growth" size={18} />
              <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider">History</h4>
            </div>
          </div>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left min-w-[600px]">
              <thead>
                <tr className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest bg-navy-950/50 font-bold">
                  <th className="px-6 py-4">Symbol</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Qty</th>
                  <th className="px-6 py-4 text-center">Price</th>
                  <th className="px-6 py-4 text-right">P/L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800">
                {orders.map((order) => {
                  const currentStock = stocks.find(s => s.id === order.stockId);
                  const currentPrice = currentStock?.price || order.price;
                  const pl = (currentPrice - order.price) * order.quantity;
                  const plPercent = ((currentPrice / order.price) - 1) * 100;
                  return (
                    <tr key={order.id} className="hover:bg-navy-800/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-sm">{order.symbol}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${order.type === 'BUY' ? 'bg-growth/20 text-growth' : 'bg-danger/20 text-danger'}`}>
                          {order.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 mono text-sm">{order.quantity}</td>
                      <td className="px-6 py-4 mono text-sm text-center text-gray-400">₹{order.price.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className={`flex flex-col items-end ${pl >= 0 ? 'text-growth' : 'text-danger'}`}>
                           <span className="mono text-xs font-bold">₹{Math.abs(pl).toLocaleString()}</span>
                           <span className="text-[9px] font-bold opacity-70">{pl >= 0 ? '+' : '-'}{Math.abs(plPercent).toFixed(2)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaperTrading;
