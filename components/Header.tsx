import React from 'react';
import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const location = useLocation();
  
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/form': return 'New Client';
      case '/table': return 'Database';
      case '/settings': return 'Settings';
      default: return 'ClientFlow';
    }
  };

  return (
    <header className="bg-white border-b border-slate-100 h-16 flex items-center px-6 sticky top-0 z-30 shadow-sm">
      <button 
        onClick={onToggleSidebar}
        className="p-2 -ml-2 mr-4 rounded-lg hover:bg-slate-100 text-slate-600 md:hidden transition-colors"
      >
        <Menu size={24} />
      </button>
      
      <div className="flex-1 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">{getPageTitle()}</h2>
        
        <div className="flex items-center gap-4">
           <div className="hidden sm:block text-right">
             <p className="text-sm font-semibold text-slate-800">Admin User</p>
             <p className="text-xs text-slate-400">admin@clientflow.com</p>
           </div>
           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30"></div>
        </div>
      </div>
    </header>
  );
};
