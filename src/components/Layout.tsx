import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Briefcase, 
  Sprout, 
  Bell, 
  User, 
  Search, 
  Menu, 
  X 
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeMenu: string;
  onMenuClick: (menu: string) => void;
}

export default function Layout({ children, activeMenu, onMenuClick }: LayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { id: 'data', label: 'Home', icon: <LayoutDashboard size={20} /> },
    { id: 'study', label: 'Study', icon: <GraduationCap size={20} /> },
    { id: 'project', label: 'Work', icon: <Briefcase size={20} /> },
    { id: 'personal', label: 'Grow', icon: <Sprout size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'profile', label: 'Profile', icon: <User size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden flex font-sans selection:bg-blue-500 selection:text-white">
      
      {/* Background Glow Premium */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>

      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 shadow-lg"
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Navigation Cố Định */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 
        bg-slate-900/80 backdrop-blur-2xl border-r border-slate-800/80 
        flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo Brand */}
        <div className="h-20 flex items-center px-8 border-b border-slate-800/60 cursor-pointer" onClick={() => onMenuClick('data')}>
          <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
            LifeOS<span className="text-blue-500">.</span>
          </h1>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.id || (activeMenu === 'project-detail' && item.id === 'project');
            return (
              <button 
                key={item.id}
                onClick={() => {
                  onMenuClick(item.id);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Profile Snippet */}
        <div className="p-4 m-4 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow-md">
            PA
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-slate-200 truncate">Phương Anh</p>
            <p className="text-[10px] text-slate-400 truncate">Free Plan • Pro Mode</p>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-950/50">
        
        {/* Topbar */}
        <header className="h-20 bg-slate-900/40 backdrop-blur-xl border-b border-slate-800/60 px-6 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center bg-slate-800/60 border border-slate-700/60 rounded-2xl px-4 py-2 w-full max-w-md ml-12 md:ml-0 shadow-inner">
            <Search className="text-slate-400 mr-2.5 flex-shrink-0" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm tác vụ, môn học, dự án..." 
              className="bg-transparent border-none outline-none text-sm w-full text-slate-200 placeholder-slate-500" 
            />
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60 hover:bg-slate-800 text-slate-300 transition-colors relative">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 border border-slate-700 flex items-center justify-center font-bold text-white text-sm shadow-md">
              PA
            </div>
          </div>
        </header>

        {/* Dynamic Page Scroll Area */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
}