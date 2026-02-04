
import React, { useEffect, useState } from 'react';
import { NavTab, ConnectionStatus, Stock, PortfolioItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Menu, ChevronLeft, Wallet, TrendingUp, Cpu, Monitor } from 'lucide-react';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  connectionStatus: ConnectionStatus;
  stocks: Stock[];
  portfolio: PortfolioItem[];
}

const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, connectionStatus, stocks, portfolio }) => {
  const { balance } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const portfolioValue = portfolio.reduce((acc, item) => {
    const stock = stocks.find(s => s.id === item.stockId);
    return acc + (stock ? stock.price * item.quantity : 0);
  }, 0);

  const netWorth = balance + portfolioValue;

  return (
    <header className={`sticky top-0 z-40 px-4 md:px-8 py-4 flex items-center justify-between transition-all duration-300 ${
      isScrolled ? 'bg-navy-950/90 backdrop-blur-xl border-b border-navy-800 shadow-2xl' : 'bg-transparent'
    }`}>
      <div className="flex items-center gap-2">
        <button className="lg:hidden p-2 text-gray-400 mr-1">
          <Menu size={20} />
        </button>
        
        <div className="flex items-center">
          {activeTab !== NavTab.DASHBOARD && (
            <button 
              onClick={() => onTabChange(NavTab.DASHBOARD)}
              className="p-2 -ml-2 text-gray-400 hover:text-white hover:bg-navy-900 rounded-xl transition-all flex items-center gap-1 group mr-4"
              title="Back to Dashboard"
            >
              <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-base md:text-xl font-black text-white tracking-tight leading-none uppercase">{activeTab}</h2>
            <div className="flex items-center gap-1.5 mt-1">
               <span className={`w-1.5 h-1.5 rounded-full ${connectionStatus === ConnectionStatus.CONNECTED ? 'bg-growth animate-pulse' : 'bg-danger'}`}></span>
               <span className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">
                 {connectionStatus === ConnectionStatus.CONNECTED ? 'Live Terminal' : 'Offline Mode'}
               </span>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md:flex flex-1 justify-center px-4">
        <div className="flex items-center gap-12 bg-navy-900/50 px-8 py-2 rounded-2xl border border-navy-800/50">
           <div className="flex flex-col items-center">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1.5 flex items-center gap-1">
                <TrendingUp size={10} className="text-growth" /> Net Worth
              </span>
              <p className="text-sm md:text-lg font-bold mono text-white leading-none">₹{netWorth.toLocaleString()}</p>
           </div>
           <div className="flex flex-col items-center border-l border-navy-800 pl-12">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1.5 flex items-center gap-1">
                <Wallet size={10} className="text-growth" /> Cash Balance
              </span>
              <p className="text-sm md:text-lg font-bold mono text-growth leading-none">₹{balance.toLocaleString()}</p>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 mr-2">
           <Cpu size={14} className="text-gray-600" />
           <div className="text-right">
              <p className="text-[8px] font-black text-gray-500 uppercase tracking-tighter leading-none">Local Core</p>
              <p className="text-[8px] font-bold text-gray-600 uppercase tracking-tighter leading-none mt-0.5">V1.0.4-SECURE</p>
           </div>
        </div>

        <button className="p-2.5 text-gray-500 hover:text-white bg-navy-900 border border-navy-800 rounded-xl transition-all relative group shadow-lg">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-growth rounded-full ring-2 ring-navy-900"></span>
        </button>

        <div className="flex items-center gap-3 p-2 bg-navy-900 border border-navy-800 rounded-xl shadow-lg">
          <div className="w-8 h-8 rounded-lg bg-navy-800 flex items-center justify-center text-growth border border-navy-700">
             <Monitor size={18} />
          </div>
          <div className="hidden sm:block">
             <p className="text-[10px] font-black text-white leading-none uppercase">Terminal-01</p>
             <p className="text-[8px] text-gray-500 font-bold tracking-tighter uppercase mt-1">Verified Device</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
