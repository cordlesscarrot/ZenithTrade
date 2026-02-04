
import React, { useState, useMemo } from 'react';
import { Stock } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, LineChart, Line, Legend, ComposedChart 
} from 'recharts';
import { Settings, Eye, EyeOff, Activity } from 'lucide-react';

interface MainChartProps {
  stock: Stock;
}

interface IndicatorSettings {
  showSMA: boolean;
  smaPeriod: number;
  showEMA: boolean;
  emaPeriod: number;
  showRSI: boolean;
  rsiPeriod: number;
}

const MainChart: React.FC<MainChartProps> = ({ stock }) => {
  const [settings, setSettings] = useState<IndicatorSettings>({
    showSMA: false,
    smaPeriod: 5,
    showEMA: false,
    emaPeriod: 5,
    showRSI: false,
    rsiPeriod: 14
  });
  const [showSettings, setShowSettings] = useState(false);

  const chartData = useMemo(() => {
    const data = stock.history.map((d, i) => {
      const point: any = { ...d };

      // Calculate SMA
      if (settings.showSMA && i >= settings.smaPeriod - 1) {
        const slice = stock.history.slice(i - settings.smaPeriod + 1, i + 1);
        const sum = slice.reduce((acc, curr) => acc + curr.price, 0);
        point.sma = parseFloat((sum / settings.smaPeriod).toFixed(2));
      }

      // Calculate EMA
      if (settings.showEMA) {
        const k = 2 / (settings.emaPeriod + 1);
        if (i === 0) {
          point.ema = d.price;
        } else {
          const prevEma = (stock as any)._lastEma || d.price;
          point.ema = parseFloat((d.price * k + prevEma * (1 - k)).toFixed(2));
        }
        (stock as any)._lastEma = point.ema;
      }

      // Calculate RSI
      if (settings.showRSI && i >= settings.rsiPeriod) {
        let gains = 0;
        let losses = 0;
        for (let j = i - settings.rsiPeriod + 1; j <= i; j++) {
          const diff = stock.history[j].price - stock.history[j - 1].price;
          if (diff >= 0) gains += diff;
          else losses -= diff;
        }
        const avgGain = gains / settings.rsiPeriod;
        const avgLoss = losses / settings.rsiPeriod;
        if (avgLoss === 0) point.rsi = 100;
        else {
          const rs = avgGain / avgLoss;
          point.rsi = parseFloat((100 - 100 / (1 + rs)).toFixed(2));
        }
      }

      return point;
    });
    delete (stock as any)._lastEma;
    return data;
  }, [stock, settings]);

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header Section */}
      <div className="flex justify-between items-start gap-4">
        <div className="overflow-hidden">
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            {stock.symbol}
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${stock.change >= 0 ? 'bg-growth/20 text-growth' : 'bg-danger/20 text-danger'}`}>
               {stock.changePercent}%
            </span>
          </h2>
          <p className="text-gray-500 text-xs truncate">{stock.name}</p>
        </div>
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          <div className="text-right">
            <p className="text-xl sm:text-3xl font-bold mono">₹{stock.price.toLocaleString()}</p>
            <p className={`text-[10px] sm:text-sm font-bold ${stock.change >= 0 ? 'text-growth' : 'text-danger'}`}>
              {stock.change >= 0 ? '+' : ''}{stock.change}
            </p>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 sm:p-2 rounded-xl transition-all ${showSettings ? 'bg-growth text-navy-950' : 'bg-navy-800 text-gray-400'}`}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Indicator Controls */}
      {showSettings && (
        <div className="bg-navy-950/50 border border-navy-800 rounded-2xl p-3 grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-3 animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between bg-navy-900/50 p-2 rounded-lg">
             <label className="text-[9px] font-bold text-gray-500 uppercase">SMA</label>
             <button onClick={() => setSettings(s => ({ ...s, showSMA: !s.showSMA }))} className={settings.showSMA ? 'text-blue-400' : 'text-gray-600'}><Eye size={12}/></button>
          </div>
          <div className="flex items-center justify-between bg-navy-900/50 p-2 rounded-lg">
             <label className="text-[9px] font-bold text-gray-500 uppercase">EMA</label>
             <button onClick={() => setSettings(s => ({ ...s, showEMA: !s.showEMA }))} className={settings.showEMA ? 'text-orange-400' : 'text-gray-600'}><Eye size={12}/></button>
          </div>
          <div className="flex items-center justify-between bg-navy-900/50 p-2 rounded-lg">
             <label className="text-[9px] font-bold text-gray-500 uppercase">RSI</label>
             <button onClick={() => setSettings(s => ({ ...s, showRSI: !s.showRSI }))} className={settings.showRSI ? 'text-purple-400' : 'text-gray-600'}><Eye size={12}/></button>
          </div>
        </div>
      )}

      {/* Main Price Chart */}
      <div className={`flex-1 w-full bg-navy-900/10 rounded-xl overflow-hidden min-h-[250px]`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={stock.change >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0.2}/>
                <stop offset="95%" stopColor={stock.change >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" hide={true} />
            <YAxis 
              domain={['auto', 'auto']} 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 9 }}
              orientation="right"
              tickFormatter={(val) => `₹${Math.round(val)}`}
            />
            <Tooltip 
              contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '10px' }}
            />
            
            <Area 
              name="Price"
              type="monotone" 
              dataKey="price" 
              stroke={stock.change >= 0 ? '#22c55e' : '#ef4444'} 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
            />

            {settings.showSMA && <Line name="SMA" type="monotone" dataKey="sma" stroke="#3b82f6" strokeWidth={1.5} dot={false} />}
            {settings.showEMA && <Line name="EMA" type="monotone" dataKey="ema" stroke="#f97316" strokeWidth={1.5} dot={false} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MainChart;
