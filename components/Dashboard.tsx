
import React from 'react';
import { NavTab, Stock, PortfolioItem, GoldRates } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, Wallet, Coins, ArrowRight, Activity, Zap, PieChart as PieChartIcon } from 'lucide-react';

interface DashboardProps {
  balance: number;
  portfolio: PortfolioItem[];
  stocks: Stock[];
  goldRates: GoldRates;
  setActiveTab: (tab: NavTab) => void;
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981'];

const Dashboard: React.FC<DashboardProps> = ({ balance, portfolio, stocks, goldRates, setActiveTab }) => {
  const portfolioValue = portfolio.reduce((acc, item) => {
    const stock = stocks.find(s => s.id === item.stockId);
    return acc + (stock ? stock.price * item.quantity : 0);
  }, 0);

  const totalAssets = balance + portfolioValue;
  const topStocks = [...stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 4);

  // Prepare data for allocation chart including Cash
  const allocationData = [
    { name: 'Cash', value: balance },
    ...portfolio.map(item => {
      const stock = stocks.find(s => s.id === item.stockId);
      return {
        name: item.symbol,
        value: stock ? stock.price * item.quantity : 0
      };
    })
  ].filter(d => d.value > 0).sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / (totalAssets || 1)) * 100).toFixed(1);
      return (
        <div className="bg-navy-950 border border-navy-800 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] font-bold text-gray-500 uppercase mb-1">{data.name}</p>
          <p className="text-sm font-mono text-white font-bold">₹{data.value.toLocaleString()}</p>
          <p className="text-[10px] text-growth font-bold mt-1">{percentage}% weight</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-navy-900 border border-navy-800 p-6 sm:p-8 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity hidden sm:block">
            <TrendingUp size={120} />
          </div>
          <div className="relative z-10">
            <p className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2">Total Net Worth</p>
            <h3 className="text-2xl sm:text-4xl font-bold mono tracking-tight text-white mb-4 break-all">₹{totalAssets.toLocaleString('en-IN')}</h3>
            <div className="flex items-center gap-2 bg-growth/10 text-growth w-fit px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold">
              <Zap size={14} /> +₹{portfolioValue.toLocaleString()} in assets
            </div>
          </div>
        </div>

        <div className="bg-navy-900 border border-navy-800 p-6 sm:p-8 rounded-3xl flex flex-col justify-between">
           <div>
             <p className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2">Virtual Wallet</p>
             <h3 className="text-2xl sm:text-4xl font-bold mono text-growth break-all">₹{balance.toLocaleString('en-IN')}</h3>
           </div>
           <button 
             onClick={() => setActiveTab(NavTab.ORDERS)}
             className="mt-6 flex items-center justify-between w-full bg-navy-800 hover:bg-navy-700 p-4 rounded-2xl transition-all group"
           >
             <div className="flex items-center gap-3">
               <Wallet className="text-growth" size={20} />
               <span className="text-sm font-bold">Go to Market</span>
             </div>
             <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
           </button>
        </div>

        <div className="bg-navy-900 border border-navy-800 p-6 sm:p-8 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <p className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest">Live Gold Rate</p>
            <div className="flex items-center gap-1.5">
               <span className="w-2 h-2 bg-yellow-500 rounded-full animate-ping"></span>
               <span className="text-[10px] text-yellow-500 font-bold tracking-tighter">LIVE</span>
            </div>
          </div>
          <h3 className="text-2xl sm:text-4xl font-bold mono text-yellow-500">₹{goldRates.karat24.toLocaleString('en-IN')}</h3>
          <div className="mt-4 flex justify-between text-[10px] sm:text-xs text-gray-500 font-medium">
             <span>22K: ₹{goldRates.karat22.toLocaleString()}</span>
             <span className="hidden sm:inline">Ref: 10g Bullion</span>
          </div>
        </div>
      </div>

      {/* Market Snapshot & Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="bg-navy-900 rounded-3xl border border-navy-800 overflow-hidden shadow-2xl">
          <div className="p-4 sm:p-6 border-b border-navy-800 flex justify-between items-center bg-navy-950/30">
             <div className="flex items-center gap-3">
               <Activity className="text-growth" size={20} />
               <h4 className="font-bold text-sm sm:text-base">Market Gainers</h4>
             </div>
             <button onClick={() => setActiveTab(NavTab.ORDERS)} className="text-xs text-growth font-bold hover:underline">View All</button>
          </div>
          <div className="divide-y divide-navy-800">
            {topStocks.map(stock => (
              <div key={stock.id} className="p-4 sm:p-6 flex justify-between items-center hover:bg-navy-800/30 transition-colors cursor-pointer group">
                <div className="flex gap-3 sm:gap-4 items-center overflow-hidden">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-navy-950 border border-navy-800 flex items-center justify-center font-bold text-base sm:text-lg text-growth shrink-0">
                    {stock.symbol[0]}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-white text-sm sm:text-base group-hover:text-growth transition-colors truncate">{stock.symbol}</p>
                    <p className="text-[10px] sm:text-xs text-gray-500 truncate">{stock.name}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="font-bold text-sm sm:text-lg mono tracking-tight">₹{stock.price.toLocaleString()}</p>
                  <p className={`text-[10px] sm:text-xs font-bold ${stock.change >= 0 ? 'text-growth' : 'text-danger'}`}>
                    {stock.change >= 0 ? '↑' : '↓'} {Math.abs(stock.changePercent)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-navy-900 rounded-3xl border border-navy-800 p-6 flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-sm sm:text-base flex items-center gap-3">
              <Coins className="text-yellow-500" size={20} />
              Asset Allocation
            </h4>
            <button 
              onClick={() => setActiveTab(NavTab.PORTFOLIO)}
              className="p-2 text-gray-500 hover:text-white bg-navy-800 rounded-xl transition-all"
            >
              <PieChartIcon size={16} />
            </button>
          </div>
          
          <div className="flex-1 relative flex items-center justify-center">
            {allocationData.length > 0 ? (
              <div className="w-full h-full flex flex-col sm:flex-row items-center">
                <div className="w-full h-64 sm:h-full sm:flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                        animationDuration={1500}
                      >
                        {allocationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="w-full sm:w-1/2 p-4 space-y-3 overflow-y-auto max-h-[180px] sm:max-h-full">
                  {allocationData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between group cursor-default">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-[11px] font-bold text-gray-400 group-hover:text-white transition-colors">{item.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-gray-500">
                        {((item.value / totalAssets) * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center opacity-30 p-10">
                <Activity className="w-12 h-12 mb-4" />
                <p className="text-base font-bold">No active positions</p>
                <p className="text-xs">Start trading to build your portfolio.</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-navy-800 text-center">
            <button onClick={() => setActiveTab(NavTab.PORTFOLIO)} className="text-[10px] font-bold text-gray-500 hover:text-growth uppercase tracking-widest transition-colors">
              Full Portfolio Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
