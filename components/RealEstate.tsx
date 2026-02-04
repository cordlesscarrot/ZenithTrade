
import React, { useState } from 'react';
import { RealEstateEntry } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend,
  Cell
} from 'recharts';
import { Search, Info, TrendingUp, Building2 } from 'lucide-react';

interface RealEstateProps {
  data: RealEstateEntry[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-navy-900 border border-navy-700 p-4 rounded-xl shadow-2xl">
        <p className="text-sm font-bold text-white mb-2">{label}</p>
        <div className="space-y-1">
          <p className="text-xs text-gray-400">
            2025: <span className="text-white font-mono">₹{payload[0].value.toLocaleString()}</span>
          </p>
          <p className="text-xs text-growth">
            2026 (Est): <span className="font-mono">₹{payload[1].value.toLocaleString()}</span>
          </p>
          <p className="text-[10px] font-bold text-growth mt-1">
            Expected Growth: {((payload[1].value / payload[0].value - 1) * 100).toFixed(1)}%
          </p>
        </div>
      </div>
    );
  }
  return null;
};

const RealEstate: React.FC<RealEstateProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item => 
    item.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const chartData = filteredData.map(item => ({
    name: item.area,
    '2025 Price': item.price2025,
    '2026 Price': item.price2026,
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-12">
      {/* Header & Search */}
      <div className="bg-navy-900/50 p-8 rounded-3xl border border-navy-800 text-center space-y-6 backdrop-blur-sm">
        <div className="flex justify-center mb-2">
          <div className="w-12 h-12 bg-growth/20 rounded-2xl flex items-center justify-center text-growth">
            <Building2 size={28} />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Real Estate Analytics</h2>
          <p className="text-gray-400 max-w-lg mx-auto mt-2">
            Visualizing price appreciation and investment yields across key urban sectors.
          </p>
        </div>
        <div className="max-w-xl mx-auto relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-growth transition-colors" size={20} />
          <input 
            type="text"
            placeholder="Search by Area (e.g. Sector 15, Silicon Suburbs)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-navy-950/50 border border-navy-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-growth focus:ring-4 focus:ring-growth/10 transition-all text-sm"
          />
        </div>
      </div>

      {/* Visual Analytics Section */}
      <div className="bg-navy-900 border border-navy-800 rounded-3xl p-6 shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center mb-8 px-2">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp size={20} className="text-growth" />
              Price Appreciation Forecast (2025 vs 2026)
            </h3>
            <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest font-bold">Projected Avg. Price per SqFt</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-navy-700"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">2025</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-growth"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">2026 (Est)</span>
            </div>
          </div>
        </div>

        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickFormatter={(value) => `₹${value/1000}k`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1e293b', opacity: 0.4 }} />
              <Bar 
                dataKey="2025 Price" 
                fill="#334155" 
                radius={[4, 4, 0, 0]} 
                barSize={32}
              />
              <Bar 
                dataKey="2026 Price" 
                fill="#22c55e" 
                radius={[4, 4, 0, 0]} 
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Data Table */}
      <div className="bg-navy-900 rounded-3xl border border-navy-800 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-navy-800 bg-navy-950/30 flex justify-between items-center">
          <h4 className="font-bold flex items-center gap-2">
            <Info size={18} className="text-blue-400" />
            Location Specifics
          </h4>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{filteredData.length} Areas Tracked</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-navy-950/50 text-gray-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-8 py-4">Sector Area</th>
                <th className="px-8 py-4 text-center">2025 Price</th>
                <th className="px-8 py-4 text-center">2026 Project.</th>
                <th className="px-8 py-4 text-right">Yield Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800">
              {filteredData.length > 0 ? filteredData.map(item => (
                <tr key={item.id} className="hover:bg-navy-800/50 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-navy-800 border border-navy-700 flex items-center justify-center text-xs font-bold text-gray-400 group-hover:border-growth group-hover:text-growth transition-colors">
                        {item.area[0]}
                      </div>
                      <span className="font-bold text-white">{item.area}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center text-gray-400 font-mono text-sm">₹{item.price2025.toLocaleString()}/sqft</td>
                  <td className="px-8 py-6 text-center text-white font-bold font-mono text-sm">₹{item.price2026.toLocaleString()}/sqft</td>
                  <td className="px-8 py-6 text-right">
                    <span className="bg-growth/10 text-growth px-3 py-1.5 rounded-xl text-xs font-bold border border-growth/20 shadow-sm">
                      {item.trend}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500 opacity-50">
                      <Search size={48} className="mb-4" />
                      <p className="text-lg font-bold">No results found</p>
                      <p className="text-sm">Try adjusting your search filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advisory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-navy-900 p-8 rounded-3xl border border-navy-800 flex gap-6 items-start shadow-xl">
           <div className="w-14 h-14 rounded-2xl bg-growth/10 flex items-center justify-center text-growth shrink-0 shadow-inner">
             <TrendingUp size={28} />
           </div>
           <div>
             <h4 className="font-bold text-lg mb-2">Portfolio Strategy</h4>
             <p className="text-sm text-gray-400 leading-relaxed">
               Market data indicates a strong correlation between upcoming infrastructure projects and Sector Appreciation. Focus on low-entry areas with high projected trends.
             </p>
           </div>
        </div>
        <div className="bg-navy-900 p-8 rounded-3xl border border-navy-800 flex gap-6 items-start shadow-xl">
           <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
             <Info size={28} />
           </div>
           <div>
             <h4 className="font-bold text-lg mb-2">Liquidity Score</h4>
             <p className="text-sm text-gray-400 leading-relaxed">
               Areas like Downtown Heights and Silicon Suburbs show higher liquidity profiles, making them suitable for mid-term exit strategies (2-3 years).
             </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RealEstate;
