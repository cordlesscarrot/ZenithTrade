
import React from 'react';
import { NewsItem } from '../types';
import { Filter, Search } from 'lucide-react';

interface NewsFeedProps {
  news: NewsItem[];
  activeCategory: NewsItem['category'] | 'ALL';
  setActiveCategory: (category: NewsItem['category'] | 'ALL') => void;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ news, activeCategory, setActiveCategory }) => {
  const filteredNews = activeCategory === 'ALL' 
    ? news 
    : news.filter(item => item.category === activeCategory);

  const categories: (NewsItem['category'] | 'ALL')[] = ['ALL', 'Stock', 'Real Estate', 'Global'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Market Insights</h2>
          <p className="text-gray-400 text-sm mt-1">Global financial intelligence and land appreciation reports.</p>
        </div>
        
        <div className="flex flex-wrap gap-2 p-1.5 bg-navy-900 border border-navy-800 rounded-2xl shadow-inner">
           {categories.map((cat) => (
             <button 
               key={cat}
               onClick={() => setActiveCategory(cat)}
               className={`px-5 py-2 rounded-xl text-xs font-bold tracking-widest transition-all duration-300 ${
                 activeCategory === cat 
                 ? 'bg-growth text-navy-950 shadow-lg shadow-growth/20' 
                 : 'text-gray-500 hover:text-white hover:bg-navy-800'
               }`}
             >
               {cat.toUpperCase()}
             </button>
           ))}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 gap-6">
        {filteredNews.length > 0 ? filteredNews.map(item => (
          <div key={item.id} className="bg-navy-900 rounded-3xl border border-navy-800 overflow-hidden hover:border-growth/40 transition-all flex flex-col md:flex-row group shadow-xl">
            <div className="md:w-80 h-56 md:h-auto bg-navy-950 overflow-hidden shrink-0 relative">
               <img 
                 src={`https://picsum.photos/seed/${item.id}/600/400`} 
                 alt="News Thumbnail" 
                 className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-70 group-hover:opacity-90"
               />
               <div className="absolute top-4 left-4">
                  <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full backdrop-blur-md border shadow-2xl ${
                    item.category === 'Stock' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 
                    item.category === 'Real Estate' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 
                    'bg-purple-500/20 text-purple-400 border-purple-500/30'
                  }`}>
                    {item.category}
                  </span>
               </div>
            </div>
            
            <div className="p-8 flex flex-col flex-1">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-growth animate-pulse"></div>
                  {item.time}
                </span>
                <div className="flex gap-4 text-gray-600">
                  <i className="fa-regular fa-bookmark cursor-pointer hover:text-white transition-colors"></i>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-4 group-hover:text-growth transition-colors leading-tight">
                {item.title}
              </h3>
              
              <p className="text-sm text-gray-400 line-clamp-3 mb-6 leading-relaxed font-medium">
                {item.summary}
              </p>
              
              <div className="mt-auto pt-6 border-t border-navy-800 flex justify-between items-center">
                 <button className="flex items-center gap-2 text-xs font-bold text-growth hover:gap-3 transition-all uppercase tracking-widest group/btn">
                   Explore Intelligence 
                   <i className="fa-solid fa-arrow-right text-[10px]"></i>
                 </button>
                 
                 <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-navy-900 bg-navy-800 overflow-hidden">
                        <img src={`https://i.pravatar.cc/150?u=${item.id}${i}`} alt="reader" />
                      </div>
                    ))}
                    <div className="w-6 h-6 rounded-full border-2 border-navy-900 bg-navy-800 flex items-center justify-center text-[8px] font-bold text-gray-400">
                      +12
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )) : (
          <div className="bg-navy-900/30 rounded-3xl border-2 border-dashed border-navy-800 p-24 text-center">
            <div className="w-20 h-20 bg-navy-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Search size={32} className="text-gray-700" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No results for "{activeCategory}"</h3>
            <p className="text-gray-500 text-sm max-w-xs mx-auto">
              We couldn't find any news items in this category at the moment. Try switching to 'ALL' to see more updates.
            </p>
            <button 
              onClick={() => setActiveCategory('ALL')}
              className="mt-8 px-8 py-3 bg-navy-800 hover:bg-navy-700 text-xs font-bold rounded-2xl transition-all border border-navy-700"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-navy-900/50 to-transparent p-12 rounded-3xl border border-navy-800/50 flex flex-col md:flex-row items-center justify-between gap-8">
         <div className="space-y-2 text-center md:text-left">
            <h4 className="text-xl font-bold">Zenith Intelligence Digest</h4>
            <p className="text-sm text-gray-500">Get weekly deep-dives into emerging market trends and virtual asset performance.</p>
         </div>
         <div className="flex w-full md:w-auto gap-2">
            <input 
              type="email" 
              placeholder="your@email.com" 
              className="flex-1 md:w-64 bg-navy-950 border border-navy-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-growth"
            />
            <button className="bg-growth text-navy-950 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-growth/20">
              Subscribe
            </button>
         </div>
      </div>
    </div>
  );
};

export default NewsFeed;
