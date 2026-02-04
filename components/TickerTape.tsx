
import React from 'react';
import { GoldRates, RealEstateEntry } from '../types';

interface TickerTapeProps {
  gold: GoldRates;
  estate: RealEstateEntry[];
}

const TickerTape: React.FC<TickerTapeProps> = ({ gold, estate }) => {
  return (
    <div className="ticker-wrap h-8 flex items-center">
      <div className="ticker">
        <span className="ticker-item text-[10px] font-bold text-gray-500">
          GOLD 24K: <span className="text-yellow-500">₹{gold.karat24}</span>
        </span>
        <span className="ticker-item text-[10px] font-bold text-gray-500">
          GOLD 22K: <span className="text-yellow-500">₹{gold.karat22}</span>
        </span>
        {estate.map(e => (
          <span key={e.id} className="ticker-item text-[10px] font-bold text-gray-500">
            {e.area.toUpperCase()}: <span className="text-growth">₹{e.price2025}/sqft</span> ({e.trend})
          </span>
        ))}
        {/* Duplicate for seamless scrolling */}
        <span className="ticker-item text-[10px] font-bold text-gray-500">
          GOLD 24K: <span className="text-yellow-500">₹{gold.karat24}</span>
        </span>
      </div>
    </div>
  );
};

export default TickerTape;
