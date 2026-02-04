
import React, { useState } from 'react';
import { Stock, PortfolioItem } from '../types';
import { Wallet, Info, ArrowUpRight, ArrowDownRight, Tag, Zap } from 'lucide-react';

interface OrderWindowProps {
  stock: Stock;
  balance: number;
  portfolio: PortfolioItem[];
  onBuy: (id: string, qty: number) => void;
  onSell: (id: string, qty: number) => void;
}

const OrderWindow: React.FC<OrderWindowProps> = ({ stock, balance, portfolio, onBuy, onSell }) => {
  const [qty, setQty] = useState(1);
  const [orderType, setOrderType] = useState<'BUY' | 'SELL'>('BUY');
  const [orderMode, setOrderMode] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [limitPrice, setLimitPrice] = useState(stock.price);
  
  const position = portfolio.find(p => p.stockId === stock.id);
  const executionPrice = orderMode === 'MARKET' ? stock.price : limitPrice;
  const orderValue = executionPrice * qty;

  return (
    <aside className="w-80 border-l border-navy-800 bg-navy-950 p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-500">
      {/* Transaction Type Toggle */}
      <div className="flex bg-navy-900 rounded-lg p-1">
        <button 
          onClick={() => setOrderType('BUY')}
          className={`flex-1 py-2 text-xs font-bold rounded transition-all ${orderType === 'BUY' ? 'bg-growth text-navy-950 shadow-lg shadow-growth/20' : 'text-gray-500 hover:text-white'}`}
        >
          BUY
        </button>
        <button 
          onClick={() => setOrderType('SELL')}
          className={`flex-1 py-2 text-xs font-bold rounded transition-all ${orderType === 'SELL' ? 'bg-danger text-white shadow-lg shadow-danger/20' : 'text-gray-500 hover:text-white'}`}
        >
          SELL
        </button>
      </div>

      {/* Order Mode Toggle */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Order Mode</label>
        <div className="flex bg-navy-900/50 rounded-lg p-1 border border-navy-800">
          <button 
            onClick={() => setOrderMode('MARKET')}
            className={`flex-1 py-2 text-[10px] font-bold rounded transition-all flex items-center justify-center gap-2 ${orderMode === 'MARKET' ? 'bg-navy-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Zap size={12} />
            MARKET
          </button>
          <button 
            onClick={() => setOrderMode('LIMIT')}
            className={`flex-1 py-2 text-[10px] font-bold rounded transition-all flex items-center justify-center gap-2 ${orderMode === 'LIMIT' ? 'bg-navy-700 text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Tag size={12} />
            LIMIT
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Limit Price Input (Conditional) */}
        {orderMode === 'LIMIT' && (
          <div className="animate-in slide-in-from-top-2 duration-300">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">Limit Price</label>
            <div className="relative">
              <input 
                type="number" 
                value={limitPrice}
                onChange={(e) => setLimitPrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-navy-900 border border-navy-800 rounded-lg px-4 py-2.5 text-sm font-bold focus:outline-none focus:border-growth/50 mono"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-gray-600 font-bold">₹</span>
            </div>
          </div>
        )}

        <div>
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 block">Quantity</label>
          <div className="flex gap-2">
            <input 
              type="number" 
              min="1"
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
              className="flex-1 bg-navy-900 border border-navy-800 rounded-lg px-4 py-2.5 text-sm font-bold focus:outline-none focus:border-growth/50 mono"
            />
            <div className="flex flex-col gap-1">
              <button onClick={() => setQty(q => q + 1)} className="bg-navy-800 hover:bg-navy-700 rounded px-2 text-xs font-bold transition-colors">+</button>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="bg-navy-800 hover:bg-navy-700 rounded px-2 text-xs font-bold transition-colors">-</button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-navy-900/50 rounded-xl border border-navy-800 space-y-3">
          <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-tight">
            <span>Execution Price</span>
            <span className="text-white">₹{executionPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-tight">
             <span>Order Value</span>
             <span className="text-white">₹{orderValue.toLocaleString()}</span>
          </div>
          <div className="h-[1px] bg-navy-800"></div>
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-tight">
             <span>Required Balance</span>
             <span className={`${balance < orderValue ? 'text-danger' : 'text-growth'} font-bold text-xs`}>₹{orderValue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <button 
          onClick={() => orderType === 'BUY' ? onBuy(stock.id, qty) : onSell(stock.id, qty)}
          disabled={orderType === 'BUY' && balance < orderValue}
          className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            orderType === 'BUY' 
            ? 'bg-growth hover:bg-growth-dark text-navy-950 shadow-growth/20' 
            : 'bg-danger hover:bg-danger-dark text-white shadow-danger/20'
          }`}
        >
          {orderType} {stock.symbol}
        </button>

        <div className="flex items-center gap-2 justify-center text-[10px] text-gray-500 font-medium italic">
          <Info className="w-3 h-3" />
          {orderMode === 'MARKET' ? 'Executed at current market price' : `Waiting for price to hit ₹${limitPrice}`}
        </div>
      </div>

      <div className="mt-auto border-t border-navy-800 pt-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center text-growth">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Available Cash</p>
            <p className="text-sm font-bold mono">₹{balance.toLocaleString()}</p>
          </div>
        </div>

        {position && (
          <div className="bg-navy-900/30 p-3 rounded-xl border border-navy-800">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Existing Position</p>
            <div className="flex justify-between items-end">
              <div>
                <span className="text-xs font-bold text-white">{position.quantity} shares</span>
                <p className="text-[10px] text-gray-500">Avg ₹{position.averagePrice.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs font-bold flex items-center gap-1 ${(stock.price - position.averagePrice) >= 0 ? 'text-growth' : 'text-danger'}`}>
                  {(stock.price - position.averagePrice) >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  ₹{((stock.price - position.averagePrice) * position.quantity).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default OrderWindow;
