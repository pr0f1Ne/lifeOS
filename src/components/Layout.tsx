import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  GraduationCap, 
  Sprout, 
  Search, 
  Bell 
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeMenu: string;
  onMenuClick: (menu: string) => void;
}

export default function Layout({ children, activeMenu, onMenuClick }: LayoutProps) {
  
  const menuItems = [
    { id: 'data', label: 'Data Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'study', label: 'Study Dashboard', icon: <GraduationCap size={20} /> },
    { id: 'project', label: 'Work & Projects', icon: <Briefcase size={20} /> },
    { id: 'personal', label: 'Personal Growth', icon: <Sprout size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[20%] right-[-5%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      <aside className="w-64 bg-white/60 backdrop-blur-xl border-r border-white/40 shadow-sm z-10 flex flex-col">
        <div className="h-20 flex items-center px-8 border-b border-white/40 cursor-pointer" onClick={() => onMenuClick('data')}>
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            LifeOS.
          </h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            // Highlight menu nếu ID trùng hoặc nếu đang ở trong project-detail (thuộc Work & Projects)
            const isActive = activeMenu === item.id || (activeMenu === 'project-detail' && item.id === 'project');
            
            return (
              <button 
                key={item.id}
                onClick={() => onMenuClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/30' 
                    : 'text-slate-600 hover:bg-white/60 hover:text-blue-600'
                }`}
              >
                {item.icon}
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col z-10 relative h-screen">
        <header className="h-20 bg-white/40 backdrop-blur-md border-b border-white/40 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center bg-white/60 border border-slate-200 rounded-full px-4 py-2 w-96">
            <Search className="text-slate-400 mr-2" size={18} />
            <input type="text" placeholder="Tìm kiếm nhanh..." className="bg-transparent border-none outline-none text-sm w-full text-slate-700" />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 bg-white/60 rounded-full border border-slate-200 hover:bg-white transition-colors relative">
              <Bell size={20} className="text-slate-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 shadow-sm border-2 border-white flex items-center justify-center font-bold text-white text-sm">PA</div>
          </div>
        </header>

        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}