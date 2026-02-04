
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PortfolioItem, Stock, RealEstateEntry } from '../types';
import { Sparkles, X, GraduationCap, Lightbulb, Send, Loader2, MessageCircle, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface CoachWidgetProps {
  balance: number;
  portfolio: PortfolioItem[];
  stocks: Stock[];
  estateData?: RealEstateEntry[];
  selectedStock?: Stock;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const MARKET_TIPS = [
  "Diversification is the only free lunch in finance! Don't put all your eggs in one basket.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Bull markets climb a wall of worry, and bear markets slide down a slope of hope.",
  "Be fearful when others are greedy, and greedy when others are fearful.",
  "Compound interest is the eighth wonder of the world. He who understands it, earns it.",
  "Volatility is the price you pay for performance. Don't let a red day rattle your strategy."
];

const CoachWidget: React.FC<CoachWidgetProps> = ({ balance, portfolio, stocks, estateData, selectedStock }) => {
  const [isTeacherActive, setIsTeacherActive] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [currentTip, setCurrentTip] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const PROF_IMAGE = "https://img.freepik.com/free-photo/3d-render-businessman-character_23-2149021200.jpg";

  useEffect(() => {
    if (isTeacherActive) {
      const timer = setTimeout(() => {
        setIsVisible(true);
        setCurrentTip(MARKET_TIPS[Math.floor(Math.random() * MARKET_TIPS.length)]);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      setIsChatOpen(false);
    }
  }, [isTeacherActive]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const totalAssetsValue = useMemo(() => {
    return portfolio.reduce((acc, item) => {
      const stock = stocks.find(s => s.id === item.stockId);
      return acc + (stock ? stock.price * item.quantity : 0);
    }, 0);
  }, [portfolio, stocks]);

  const totalNetWorth = balance + totalAssetsValue;

  const handleSendMessage = async (customText?: string) => {
    const text = customText || input;
    if (!text.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const portfolioContext = portfolio.map(p => {
        const stock = stocks.find(s => s.id === p.stockId);
        return `${p.symbol}: ${p.quantity} shares (CMP: ₹${stock?.price.toFixed(2)})`;
      }).join(', ');

      const systemInstruction = `You are Professor Profit, the friendly financial expert. 
      You help users clear their doubts about trading, investing, and their current portfolio.
      Portfolio: [${portfolioContext || 'Empty'}]
      Net Worth: ₹${totalNetWorth.toLocaleString()}
      Tone: Enthusiastic, educational, and mentor-like.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: messages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })).concat([{ role: 'user', parts: [{ text }] }]) as any,
        config: { systemInstruction }
      });

      const aiResponse = response.text || "I'm processing the data. Please hold on!";
      setMessages([...newMessages, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      setMessages([...newMessages, { role: 'ai', content: "Market's a bit noisy! Let's try that again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startAnalysisChat = () => {
    if (!isTeacherActive) setIsTeacherActive(true);
    setIsAnalyzing(true);
    setIsChatOpen(true);
    setTimeout(() => {
      handleSendMessage("Hey Professor! Give me some feedback on my portfolio performance.");
      setIsAnalyzing(false);
    }, 500);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end pointer-events-none">
      <div className="mb-4 pointer-events-auto">
        <button 
          onClick={() => setIsTeacherActive(!isTeacherActive)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all shadow-lg active:scale-95 ${
            isTeacherActive 
              ? 'bg-growth/10 border-growth text-growth' 
              : 'bg-navy-900 border-navy-700 text-gray-500'
          }`}
          title={isTeacherActive ? "Deactivate AI Teacher" : "Activate AI Teacher"}
        >
          <GraduationCap size={14} className={isTeacherActive ? 'animate-bounce' : ''} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Teacher {isTeacherActive ? 'ON' : 'OFF'}
          </span>
          <div className={`w-6 h-3 rounded-full relative transition-colors ${isTeacherActive ? 'bg-growth' : 'bg-gray-700'}`}>
            <div className={`absolute top-0.5 w-2 h-2 rounded-full bg-white transition-all ${isTeacherActive ? 'right-0.5' : 'left-0.5'}`}></div>
          </div>
        </button>
      </div>

      {isTeacherActive && (
        <>
          {!isChatOpen && selectedStock && (
            <div className="mb-4 animate-in slide-in-from-right fade-in duration-500 pointer-events-auto max-w-xs">
              <div className="bg-white text-navy-950 p-4 rounded-3xl shadow-2xl border border-gray-100 relative group">
                 <div className="flex items-center gap-2 mb-2">
                    <Lightbulb size={14} className="text-yellow-500 fill-yellow-500/20" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Teacher Insight</span>
                 </div>
                 <h5 className="text-xs font-black text-navy-900 mb-1 uppercase">{selectedStock.symbol} ANALYSIS!</h5>
                 <p className="text-[11px] text-gray-600 font-bold leading-tight">
                    {selectedStock.category === 'Global' 
                      ? "High stability global demand makes this a safe haven for dollar-indexed growth."
                      : "Sensitive to domestic policy and GDP growth. Ideal for long-term Indian exposure."}
                 </p>
                 <div className="absolute -bottom-2 right-10 w-4 h-4 bg-white rotate-45 border-r border-b border-gray-100"></div>
              </div>
            </div>
          )}

          {isChatOpen && (
            <div className="mb-6 w-[360px] h-[520px] bg-white rounded-[2.5rem] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.35)] border border-gray-100 flex flex-col overflow-hidden pointer-events-auto animate-in zoom-in slide-in-from-bottom-10 duration-500">
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                 <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full border-2 border-white shadow-lg overflow-hidden bg-navy-900">
                       <img src={PROF_IMAGE} alt="Professor" className="w-full h-full object-cover scale-125" />
                    </div>
                    <div>
                       <h4 className="text-xs font-black text-navy-900 uppercase tracking-tight">Professor Profit</h4>
                       <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-growth rounded-full animate-pulse"></span>
                          <span className="text-[9px] font-black text-growth uppercase">Teaching Mode</span>
                       </div>
                    </div>
                 </div>
                 <button onClick={() => setIsChatOpen(false)} className="p-2.5 text-gray-400 hover:text-navy-950 hover:bg-gray-100 rounded-full transition-all">
                    <X size={20} />
                 </button>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5 bg-gray-50/10 scroll-smooth">
                 {messages.length === 0 && (
                   <div className="text-center py-12 px-8">
                      <div className="w-16 h-16 bg-navy-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-navy-900">
                         <GraduationCap size={32} />
                      </div>
                      <h5 className="text-sm font-black text-navy-900 mb-2 uppercase tracking-tight">Clear your doubts!</h5>
                      <p className="text-xs font-bold text-gray-400 leading-relaxed">
                        Ask me about market terms, portfolio health, or why a specific stock is moving.
                      </p>
                   </div>
                 )}
                 {messages.map((m, idx) => (
                   <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                      <div className={`max-w-[85%] px-4 py-3.5 rounded-3xl text-[11px] font-bold leading-relaxed ${
                        m.role === 'user' 
                          ? 'bg-navy-950 text-white rounded-tr-none shadow-xl' 
                          : 'bg-white border border-gray-100 text-gray-700 rounded-tl-none shadow-md'
                      }`}>
                        {m.content}
                      </div>
                   </div>
                 ))}
                 {isLoading && (
                   <div className="flex justify-start">
                      <div className="bg-white border border-gray-100 px-4 py-3 rounded-3xl rounded-tl-none shadow-md flex items-center gap-3">
                         <Loader2 size={14} className="text-navy-900 animate-spin" />
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Professor is thinking...</span>
                      </div>
                   </div>
                 )}
              </div>

              <div className="p-5 bg-white border-t border-gray-50">
                 <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-3">
                    <input 
                      type="text" 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask your doubt..."
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3 text-xs font-bold focus:outline-none focus:border-navy-950 transition-all text-navy-900"
                    />
                    <button 
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      className="w-12 h-12 bg-navy-950 text-white rounded-2xl flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                    >
                      <Send size={18} />
                    </button>
                 </form>
              </div>
            </div>
          )}

          {!isChatOpen && isVisible && (
            <div className="mb-4 space-y-4 pointer-events-auto flex flex-col items-end pr-8">
              <button 
                onClick={() => { setIsChatOpen(true); handleSendMessage("Professor, show me some investment tips!"); }}
                className="group bg-white text-navy-950 px-8 py-5 rounded-[2.5rem] rounded-br-none shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] border border-gray-100 animate-in zoom-in duration-300 hover:scale-105 transition-all text-left relative"
              >
                <h4 className="text-sm font-black uppercase tracking-tighter text-navy-900">INVESTMENT TIPS!</h4>
                <div className="absolute -bottom-2 right-0 w-5 h-5 bg-white rotate-45 shadow-sm"></div>
              </button>

              <button 
                onClick={startAnalysisChat}
                className="group bg-white text-navy-950 px-8 py-5 rounded-[2.5rem] rounded-br-none shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] border border-gray-100 animate-in slide-in-from-bottom-2 duration-500 delay-150 flex items-center gap-3 hover:scale-105 transition-all relative"
              >
                <h4 className="text-sm font-black uppercase tracking-tighter text-navy-900">
                  PORTFOLIO FEEDBACK <span className="text-growth font-black">+15%</span>
                </h4>
                <div className="absolute -bottom-2 right-0 w-5 h-5 bg-white rotate-45 shadow-sm"></div>
              </button>
            </div>
          )}

          <div className="flex items-center gap-6 pointer-events-auto">
            <div className="flex flex-col items-end gap-2">
               <button 
                 onClick={() => setIsChatOpen(!isChatOpen)}
                 className="group flex items-center gap-2 bg-white border border-gray-100 hover:bg-gray-50 px-5 py-2.5 rounded-full transition-all shadow-2xl active:scale-95 ring-1 ring-gray-200"
               >
                 <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isChatOpen ? 'bg-navy-900' : 'bg-danger'}`}>
                    {isChatOpen ? <X size={12} className="text-white" /> : <CheckCircle2 size={12} className="text-white" />}
                 </div>
                 <span className="text-[11px] font-black text-navy-900 uppercase tracking-tight">{isChatOpen ? 'Exit' : 'Feedback?'}</span>
               </button>
            </div>

            <div className="relative group cursor-pointer" onClick={() => setIsChatOpen(!isChatOpen)}>
              <div className="absolute -inset-4 bg-gradient-to-tr from-growth/30 via-transparent to-blue-500/30 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
              <div className="w-28 h-28 rounded-full border-4 border-white overflow-hidden bg-white shadow-2xl relative transition-transform duration-500 group-hover:scale-105">
                <img 
                  src={PROF_IMAGE} 
                  alt="Professor Profit" 
                  className="w-full h-full object-cover scale-110 translate-y-2"
                />
              </div>
              <div className="absolute bottom-1 right-1 bg-navy-950 p-2.5 rounded-2xl text-growth shadow-xl ring-4 ring-white animate-in zoom-in duration-700">
                 {isChatOpen ? <MessageCircle size={20} /> : <GraduationCap size={20} />}
              </div>
            </div>
          </div>
        </>
      )}

      {!isTeacherActive && (
        <div className="pointer-events-auto opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
           <div className="w-12 h-12 rounded-full border-2 border-white overflow-hidden bg-white shadow-lg cursor-pointer" onClick={() => setIsTeacherActive(true)}>
             <img src={PROF_IMAGE} alt="Professor" className="w-full h-full object-cover scale-110" />
           </div>
        </div>
      )}
    </div>
  );
};

export default CoachWidget;
