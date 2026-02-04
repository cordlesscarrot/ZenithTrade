
import React, { useEffect, useState } from 'react';
import { NavTab, ConnectionStatus, Stock, PortfolioItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Search, Bell, Menu, ArrowUpRight, ChevronLeft, Wallet, TrendingUp } from 'lucide-react';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  connectionStatus: ConnectionStatus;
  stocks: Stock[];
  portfolio: PortfolioItem[];
}

const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange, connectionStatus, stocks, portfolio }) => {
  const { currentUser, loginWithGoogle, balance } = useAuth();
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
    <header className={`sticky top-0 z-40 px-4 md:px-8 py-3 flex items-center justify-between transition-all duration-300 ${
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
              className="p-2 -ml-2 text-gray-400 hover:text-white hover:bg-navy-900 rounded-xl transition-all flex items-center gap-1 group mr-2"
              title="Back to Dashboard"
            >
              <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-base md:text-xl font-black text-white tracking-tight leading-none uppercase">{activeTab}</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 flex justify-center px-4">
        <div className="flex items-center gap-4 md:gap-8">
           <div className="flex flex-col items-center">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1 flex items-center gap-1">
                <TrendingUp size={10} className="text-growth" /> Net Worth
              </span>
              <p className="text-xs md:text-lg font-bold mono text-white leading-none">₹{netWorth.toLocaleString()}</p>
           </div>
           <div className="hidden sm:flex flex-col items-center border-l border-navy-800 pl-8">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1 flex items-center gap-1">
                <Wallet size={10} className="text-growth" /> Cash
              </span>
              <p className="text-xs md:text-lg font-bold mono text-growth leading-none">₹{balance.toLocaleString()}</p>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden sm:block p-2 text-gray-500 hover:text-white bg-navy-900 border border-navy-800 rounded-xl transition-all relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-growth rounded-full ring-2 ring-navy-900"></span>
        </button>

        {currentUser ? (
          <div className="flex items-center gap-3 p-1 pl-3 bg-navy-900 border border-navy-800 rounded-xl group cursor-pointer hover:border-growth transition-all shadow-lg">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-white truncate max-w-[80px] tracking-tight uppercase">{currentUser.displayName?.split(' ')[0]}</p>
              <p className="text-[8px] text-gray-500 font-bold tracking-tighter uppercase">Verified Terminal</p>
            </div>
            <img 
              src={currentUser.photoURL!} 
              className="w-8 h-8 rounded-lg object-cover border border-navy-700 group-hover:border-growth transition-colors shadow-inner" 
              alt="Avatar"
            />
          </div>
        ) : (
          <button 
            onClick={loginWithGoogle}
            className="flex items-center gap-2 bg-white text-navy-950 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-gray-200 transition-all active:scale-95 shrink-0 shadow-lg"
          >
            <span>Login</span>
            <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
