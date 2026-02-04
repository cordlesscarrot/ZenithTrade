
import React from 'react';
import { Stock } from '../types';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';

interface WatchlistProps {
  stocks: Stock[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const Watchlist: React.FC<WatchlistProps> = ({ stocks, selectedId, onSelect }) => {
  return (
    <aside className="w-80 border-r border-navy-800 flex flex-col bg-navy-950 h-full">
      <div className="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Market Watch</h3>
        <span className="text-[10px] text-gray-600 font-bold">{stocks.length} assets</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {stocks.map(stock => (
          <div
            key={stock.id}
            onClick={() => onSelect(stock.id)}
            className={`px-4 py-4 flex justify-between items-center cursor-pointer transition-all border-b border-navy-800/50 ${
              selectedId === stock.id ? 'bg-growth/5 border-l-4 border-growth' : 'hover:bg-navy-800/50'
            }`}
          >
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight">{stock.symbol}</span>
              <span className="text-[10px] text-gray-500 font-medium truncate w-32">{stock.name}</span>
            </div>
            <div className="text-right flex flex-col items-end">
              <span className="mono text-sm font-bold">₹{stock.price.toLocaleString()}</span>
              <div className={`flex items-center gap-1 text-[10px] font-bold ${stock.change >= 0 ? 'text-growth' : 'text-danger'}`}>
                {stock.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stock.changePercent}%
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-navy-700 transition-transform ${selectedId === stock.id ? 'translate-x-1' : ''}`} />
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Watchlist;
