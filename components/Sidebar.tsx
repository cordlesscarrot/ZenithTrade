
import React from 'react';
import { NavTab } from '../types';
import { LayoutDashboard, TrendingUp, Building2, Newspaper, Briefcase, Settings, HelpCircle, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { logout } = useAuth();
  
  const menuItems = [
    { name: NavTab.DASHBOARD, icon: LayoutDashboard },
    { name: NavTab.ORDERS, icon: TrendingUp, label: 'Market' },
    { name: NavTab.PORTFOLIO, icon: Briefcase },
    { name: NavTab.REAL_ESTATE, icon: Building2 },
    { name: NavTab.NEWS, icon: Newspaper },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-72 bg-navy-950 border-r border-navy-800 h-screen sticky top-0 p-6">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-10 h-10 bg-growth flex items-center justify-center rounded-2xl shadow-lg shadow-growth/20">
          <TrendingUp className="text-navy-950" size={24} />
        </div>
        <h1 className="text-xl font-extrabold tracking-tighter text-white">ZENITH<span className="text-growth">TRADE</span></h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.name}
            onClick={() => setActiveTab(item.name)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
              activeTab === item.name
                ? 'bg-growth text-navy-950 font-bold shadow-xl shadow-growth/10'
                : 'text-gray-500 hover:bg-navy-900 hover:text-white'
            }`}
          >
            <item.icon size={22} className={activeTab === item.name ? 'text-navy-950' : 'text-gray-500 group-hover:text-growth transition-colors'} />
            <span className="text-sm tracking-tight">{item.label || item.name}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-2 pt-6 border-t border-navy-800">
        <button className="w-full flex items-center gap-4 px-4 py-3 text-gray-500 hover:text-white transition-colors">
          <Settings size={20} />
          <span className="text-sm">Settings</span>
        </button>
        <button className="w-full flex items-center gap-4 px-4 py-3 text-gray-500 hover:text-white transition-colors">
          <HelpCircle size={20} />
          <span className="text-sm">Support</span>
        </button>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-4 px-4 py-3 text-red-500/70 hover:text-red-400 transition-colors"
        >
          <LogOut size={20} />
          <span className="text-sm">Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
