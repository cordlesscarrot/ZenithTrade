
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { PortfolioItem, Stock } from '../types';
import { Send, Bot, User, Sparkles, Brain, GraduationCap, ArrowRight, Loader2 } from 'lucide-react';

interface AICoachProps {
  portfolio: PortfolioItem[];
  stocks: Stock[];
  balance: number;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

const AICoach: React.FC<AICoachProps> = ({ portfolio, stocks, balance }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: "Hello! I'm Zenith, your professional stock market coach. Whether you want to understand market fundamentals, analyze your portfolio, or learn about a specific stock, I'm here to help. What would you like to explore today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (customMessage?: string) => {
    const text = customMessage || input;
    if (!text.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const portfolioContext = portfolio.map(p => {
        const stock = stocks.find(s => s.id === p.stockId);
        return `${p.symbol}: ${p.quantity} shares @ avg ₹${p.averagePrice.toFixed(2)} (Current: ₹${stock?.price.toFixed(2)})`;
      }).join(', ');

      const marketContext = stocks.slice(0, 10).map(s => `${s.symbol}: ₹${s.price}`).join(', ');

      const systemInstruction = `You are Zenith, a professional financial advisor and stock market coach. 
      Your goal is to help users understand investing, analyze their virtual portfolio, and teach them market fundamentals. 
      Professional, data-driven, and encouraging. 
      Current Portfolio: [${portfolioContext || 'Empty'}]
      Virtual Balance: ₹${balance.toLocaleString()}
      Top Market Tickers: [${marketContext}]
      Rules:
      1. Be concise but educational.
      2. If asked about a stock you have data for, use it.
      3. Use markdown for better readability (bolding, lists).
      4. Always include a short disclaimer that this is virtual simulation and not financial advice.
      5. Don't be too robotic; have a mentor-like personality.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: messages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })).concat([{ role: 'user', parts: [{ text }] }]) as any,
        config: {
          systemInstruction
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't generate a response. Please try again.";
      setMessages([...newMessages, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages([...newMessages, { role: 'ai', content: "I encountered an error connecting to my neural network. Please check your connection or try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "Analyze my current portfolio risk",
    "What is the P/E ratio and why does it matter?",
    "Explain the 'RSI' indicator simply",
    "Should I buy more Reliance or wait?",
    "Market outlook for the next week"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-navy-900 border border-navy-800 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in duration-500">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-navy-800 bg-navy-950/30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-growth/20 rounded-xl flex items-center justify-center text-growth shadow-lg shadow-growth/10">
            <Brain size={24} />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              Zenith AI Coach
              <span className="text-[10px] bg-growth/10 text-growth px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Mentor</span>
            </h3>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Intelligence Session</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 bg-navy-800 px-3 py-1.5 rounded-full">
           <span className="w-2 h-2 bg-growth rounded-full animate-pulse"></span>
           <span className="text-[10px] font-bold text-gray-400">ZENITH-v3.0.1</span>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth"
      >
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-3 max-w-[85%] sm:max-w-[75%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border shadow-sm ${
                m.role === 'user' ? 'bg-navy-800 border-navy-700 text-gray-400' : 'bg-growth text-navy-950 border-growth/20'
              }`}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-navy-800 text-white rounded-tr-none' 
                  : 'bg-navy-950 border border-navy-800 text-gray-200 rounded-tl-none prose prose-invert prose-sm max-w-none'
              }`}>
                {m.content.split('\n').map((line, i) => (
                  <p key={i} className={i !== 0 ? 'mt-2' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3 max-w-[75%]">
              <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center bg-growth text-navy-950 border border-growth/20">
                <Loader2 size={16} className="animate-spin" />
              </div>
              <div className="p-4 bg-navy-950 border border-navy-800 rounded-2xl rounded-tl-none flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-gray-600 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer / Input */}
      <div className="p-4 sm:p-6 bg-navy-950/50 border-t border-navy-800 space-y-4">
        {/* Quick Suggestions */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(s)}
              className="whitespace-nowrap px-4 py-2 bg-navy-900 border border-navy-800 rounded-full text-[10px] font-bold text-gray-500 hover:text-growth hover:border-growth transition-all"
            >
              {s}
            </button>
          ))}
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
          className="flex gap-3"
        >
          <div className="relative flex-1">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Zenith anything about the market..."
              className="w-full bg-navy-900 border border-navy-800 rounded-2xl py-3.5 pl-5 pr-12 text-sm focus:outline-none focus:border-growth transition-all"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600">
               <Sparkles size={16} className={isLoading ? 'animate-spin' : ''} />
            </div>
          </div>
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-growth text-navy-950 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-growth/10 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AICoach;
