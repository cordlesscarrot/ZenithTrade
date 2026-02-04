
import React from 'react';
import { PortfolioItem, Stock } from '../types';
import { TrendingUp, TrendingDown, Target, Activity, PieChart as PieChartIcon, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

interface PortfolioViewProps {
  portfolio: PortfolioItem[];
  stocks: Stock[];
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981'];

const PortfolioView: React.FC<PortfolioViewProps> = ({ portfolio, stocks }) => {
  const { balance, updateBalance, updatePortfolio, addOrder } = useAuth();

  const totalInvested = portfolio.reduce((acc, item) => acc + (item.averagePrice * item.quantity), 0);
  const currentTotal = portfolio.reduce((acc, item) => {
    const stock = stocks.find(s => s.id === item.stockId);
    return acc + (stock ? stock.price * item.quantity : 0);
  }, 0);
  const totalPnL = currentTotal - totalInvested;
  const pnlPercentGlobal = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  const handleSellAll = () => {
    if (portfolio.length === 0) return;
    
    const confirmLiquidate = window.confirm(
      `Liquidate Portfolio?\n\nThis will sell all ${portfolio.length} positions at current market prices.\nEstimated proceeds: ₹${currentTotal.toLocaleString()}`
    );

    if (!confirmLiquidate) return;

    let totalProceeds = 0;
    portfolio.forEach(item => {
      const stock = stocks.find(s => s.id === item.stockId);
      if (stock) {
        const proceeds = stock.price * item.quantity;
        totalProceeds += proceeds;
        
        addOrder({
          stockId: item.stockId,
          symbol: item.symbol,
          type: 'SELL',
          quantity: item.quantity,
          price: stock.price
        });
      }
    });

    updateBalance(balance + totalProceeds);
    updatePortfolio([]);
  };

  // Prepare data for allocation chart
  const allocationData = portfolio.map(item => {
    const stock = stocks.find(s => s.id === item.stockId);
    const value = stock ? stock.price * item.quantity : 0;
    return {
      name: item.symbol,
      value: parseFloat(value.toFixed(2))
    };
  }).sort((a, b) => b.value - a.value);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = ((data.value / (currentTotal || 1)) * 100).toFixed(1);
      return (
        <div className="bg-navy-900 border border-navy-800 p-3 rounded-xl shadow-2xl">
          <p className="text-xs font-bold text-white mb-1">{data.name}</p>
          <p className="text-sm font-mono text-growth">₹{data.value.toLocaleString()}</p>
          <p className="text-[10px] text-gray-500 font-bold">{percentage}% of portfolio</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex-1 space-y-6 sm:space-y-8 bg-navy-950 animate-in fade-in duration-700 pb-10">
      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-navy-900 border border-navy-800 p-6 rounded-3xl shadow-xl">
           <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Current Value</p>
           <h3 className="text-2xl sm:text-3xl font-bold mono break-all">₹{currentTotal.toLocaleString()}</h3>
           <div className={`flex items-center gap-1 mt-2 text-xs sm:text-sm font-bold ${totalPnL >= 0 ? 'text-growth' : 'text-danger'}`}>
              {totalPnL >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              ₹{Math.abs(totalPnL).toLocaleString()} ({pnlPercentGlobal.toFixed(2)}%)
           </div>
        </div>
        <div className="bg-navy-900 border border-navy-800 p-6 rounded-3xl shadow-xl">
           <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Invested Capital</p>
           <h3 className="text-2xl sm:text-3xl font-bold mono break-all">₹{totalInvested.toLocaleString()}</h3>
           <p className="text-[10px] text-gray-500 mt-2 font-medium">Across {portfolio.length} active positions</p>
        </div>
        <div className="bg-navy-900 border border-navy-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between">
           <div className="flex justify-between items-center">
              <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Health Score</p>
              <Target className="w-4 h-4 text-growth" />
           </div>
           <div>
             <div className="flex justify-between items-end mb-1">
                <span className="text-xl sm:text-2xl font-bold mono">78.4%</span>
                <span className="text-[10px] text-gray-500 font-bold uppercase">Strong</span>
             </div>
             <div className="w-full bg-navy-800 h-1.5 sm:h-2 rounded-full overflow-hidden">
                <div className="bg-growth h-full rounded-full transition-all duration-1000" style={{ width: '78.4%' }}></div>
             </div>
           </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
        <div className="lg:col-span-1 bg-navy-900 border border-navy-800 p-6 rounded-3xl shadow-xl min-h-[350px] sm:h-[400px] flex flex-col">
          <div className="flex items-center gap-3 mb-4">
             <PieChartIcon className="text-growth" size={18} />
             <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider">Allocation</h4>
          </div>
          <div className="flex-1 w-full relative">
            {portfolio.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconType="circle"
                    formatter={(value) => <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter ml-1">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 opacity-20">
                <PieChartIcon size={40} className="mb-4" />
                <p className="text-[10px] font-bold uppercase tracking-widest">No data</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 bg-navy-900 border border-navy-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-4 sm:p-6 border-b border-navy-800 flex items-center justify-between bg-navy-950/20">
             <div className="flex items-center gap-3">
               <Activity className="text-growth w-5 h-5" />
               <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wider">Position Matrix</h4>
             </div>
             {portfolio.length > 0 && (
               <button 
                 onClick={handleSellAll}
                 className="flex items-center gap-2 bg-danger/10 hover:bg-danger text-danger hover:text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-danger/20 active:scale-95"
               >
                 <Trash2 size={14} />
                 Liquidate All
               </button>
             )}
          </div>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="text-[10px] text-gray-500 uppercase tracking-widest bg-navy-950/50">
                  <th className="px-6 py-4">Symbol</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Avg Price</th>
                  <th className="px-6 py-4">Invested</th>
                  <th className="px-6 py-4">Market Value</th>
                  <th className="px-6 py-4 text-right">Profit/Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800">
                {portfolio.map(item => {
                  const stock = stocks.find(s => s.id === item.stockId);
                  const currentPrice = stock?.price || 0;
                  const invested = item.averagePrice * item.quantity;
                  const marketValue = currentPrice * item.quantity;
                  const pnl = marketValue - invested;
                  const pnlPercent = invested > 0 ? (pnl / invested) * 100 : 0;
                  
                  return (
                    <tr key={item.stockId} className="hover:bg-navy-800/30 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-white group-hover:text-growth transition-colors">{item.symbol}</span>
                          <span className="text-[10px] text-gray-500 font-mono tracking-tighter">CMP: ₹{currentPrice.toFixed(2)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 mono text-sm">{item.quantity}</td>
                      <td className="px-6 py-5 mono text-sm text-gray-400">₹{item.averagePrice.toFixed(2)}</td>
                      <td className="px-6 py-5 mono text-sm font-bold">₹{invested.toLocaleString()}</td>
                      <td className="px-6 py-5 mono text-sm font-bold">₹{marketValue.toLocaleString()}</td>
                      <td className="px-6 py-5 text-right font-bold">
                        <div className={`flex flex-col items-end ${pnl >= 0 ? 'text-growth' : 'text-danger'}`}>
                           <span className="mono text-sm">{pnl >= 0 ? '+' : ''}₹{Math.abs(pnl).toLocaleString()}</span>
                           <span className="text-[10px] font-bold">{pnl >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {portfolio.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center text-gray-500 italic text-sm">No holdings.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioView;
