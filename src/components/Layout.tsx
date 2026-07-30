import React, { useState, useEffect, useRef } from 'react';
import GlobalSearch from './GlobalSearch';
import Welcome from './Welcome';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Briefcase, 
  Sprout, 
  Bell, 
  Menu, 
  X,
  Sun,
  Moon,
  Camera,
  LogOut,
  Hexagon,
  Activity
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeMenu: string;
  onMenuClick: (menu: string) => void;
}

export default function Layout({ children, activeMenu, onMenuClick }: LayoutProps) {
  // --- STATE: Quản lý các màn hình chuyển tiếp ---
  const [showWelcome, setShowWelcome] = useState(true);
  const [isSettingUp, setIsSettingUp] = useState(false);

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // --- STATE: THEME (Mặc định là dark) ---
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // --- STATE: QUẢN LÝ THÔNG TIN USER ---
  // Khởi tạo từ localStorage
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('lifeos_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        name: parsed.fullName,
        email: 'phuonganh@lifeos.com',
        avatar: parsed.avatar
      };
    }
    return {
      name: 'Phương Anh',
      email: 'phuonganh@lifeos.com',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PA' 
    };
  });

  // Lắng nghe sự kiện khi Profile được cập nhật bên component EditProfile
  useEffect(() => {
    const handleProfileUpdate = () => {
      const saved = localStorage.getItem('lifeos_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        setUserProfile(prev => ({
          ...prev,
          name: parsed.fullName,
          avatar: parsed.avatar
        }));
      }
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    return () => window.removeEventListener('profileUpdated', handleProfileUpdate);
  }, []);

  // --- MOCK DATA: Smart Reminders ---
  const smartReminders = [
    { id: 1, title: 'Exam tomorrow', desc: 'Midterm Revision - Macroeconomics', time: 'Trong 12 giờ', type: 'urgent' },
    { id: 2, title: 'Assignment due', desc: 'Marketing Report', time: 'Trong 2 ngày', type: 'warning' },
    { id: 3, title: 'Study session', desc: 'Lịch học Statistics sắp bắt đầu', time: '30 phút nữa', type: 'info' }
  ];

  const menuItems = [
    { id: 'data', label: 'Home', icon: <LayoutDashboard size={20} /> },
    { id: 'study', label: 'Study', icon: <GraduationCap size={20} /> },
    { id: 'project', label: 'Work', icon: <Briefcase size={20} /> },
    { id: 'personal', label: 'Grow', icon: <Sprout size={20} /> },
  ];

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  // --- LOGIC: Click ra ngoài để đóng dropdown ---
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- LOGIC: Xử lý khi chọn chức năng ở màn Welcome ---
  const handleWelcomeSelect = (path: string) => {
    setShowWelcome(false); 
    setIsSettingUp(true);  
    onMenuClick(path);     
  };

  // --- LOGIC: Tự động ẩn trang SettingUp sau 2 giây ---
  useEffect(() => {
    if (isSettingUp) {
      const timer = setTimeout(() => {
        setIsSettingUp(false);
      }, 2000); 
      return () => clearTimeout(timer);
    }
  }, [isSettingUp]);

  // ==========================================
  // GIAO DIỆN CHỌN MODULE (WELCOME)
  // ==========================================
  if (showWelcome) {
    return (
      <Welcome 
        onSelect={handleWelcomeSelect} 
      />
    );
  }

  // ==========================================
  // GIAO DIỆN CHỜ "ĐANG THIẾT LẬP..."
  // ==========================================
  if (isSettingUp) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0d1117] text-slate-300 font-sans">
         <div className="text-center animate-in fade-in zoom-in duration-500 flex flex-col items-center">
            <Hexagon size={64} className="mb-8 text-blue-500 animate-pulse" />
            <h1 className="text-4xl lg:text-5xl font-black text-white mb-6 tracking-tight">
              Chào mừng trở lại,<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mt-2 inline-block">{userProfile.name}</span>
            </h1>
            <p className="text-slate-400 flex items-center justify-center gap-3 text-sm font-medium">
              <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
              Đang thiết lập không gian làm việc...
            </p>
         </div>
      </div>
    );
  }

  // ==========================================
  // GIAO DIỆN CHÍNH CỦA ỨNG DỤNG (DASHBOARD)
  // ==========================================
  return (
    <div className={`min-h-screen relative overflow-hidden flex font-sans transition-colors duration-500 ease-in-out ${
      theme === 'dark' 
        ? 'bg-slate-950 text-slate-100 selection:bg-blue-500 selection:text-white' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100 text-slate-800 selection:bg-blue-300 selection:text-slate-900'
    }`}>
      
      {/* Background Glow Premium (Chỉ hiện rõ ở Dark Mode) */}
      {theme === 'dark' && (
        <>
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
        </>
      )}

      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className={`md:hidden fixed top-4 left-4 z-50 p-2.5 border rounded-xl shadow-lg ${
          theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-blue-100 text-slate-600'
        }`}
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* SIDEBAR NAVIGATION */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 backdrop-blur-2xl border-r 
        flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white/80 border-blue-100/60 shadow-[4px_0_24px_rgba(0,0,0,0.02)]'}
      `}>
        <div className={`h-20 flex items-center px-8 border-b cursor-pointer ${theme === 'dark' ? 'border-slate-800/60' : 'border-blue-50'}`} onClick={() => onMenuClick('data')}>
          <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500">
            LifeOS.
          </h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.id || (activeMenu === 'project-detail' && item.id === 'project');
            return (
              <button 
                key={item.id}
                onClick={() => { onMenuClick(item.id); setIsMobileOpen(false); }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-semibold' 
                    : theme === 'dark'
                      ? 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      : 'text-slate-500 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTAINER */}
      <main className={`flex-1 flex flex-col min-w-0 h-screen overflow-hidden ${theme === 'dark' ? 'bg-slate-950/50' : 'bg-transparent'}`}>
        
        {/* TOPBAR */}
        <header className={`h-20 backdrop-blur-xl border-b px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 ${
          theme === 'dark' ? 'bg-slate-900/40 border-slate-800/60' : 'bg-white/40 border-blue-100/60'
        }`}>
          <div className="flex-1 max-w-2xl mx-8 flex justify-center">
            <GlobalSearch />
          </div>

          <div className="flex items-center gap-4">
            
            {/* SMART REMINDER DROPDOWN */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                className={`p-2.5 rounded-xl border transition-colors relative ${
                  theme === 'dark' ? 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 text-slate-300' : 'bg-white border-blue-100 hover:bg-blue-50 text-slate-600 shadow-sm'
                }`}
              >
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              </button>

              {isNotifOpen && (
                <div className={`absolute right-0 mt-3 w-80 border rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-blue-100'
                }`}>
                  <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-slate-800 bg-slate-800/30' : 'border-blue-50 bg-blue-50/50'}`}>
                    <h3 className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>Smart Reminders</h3>
                    <span className="text-[10px] font-bold bg-blue-600 px-2 py-0.5 rounded-md text-white shadow-sm">
                      {smartReminders.length} New
                    </span>
                  </div>
                  
                  <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                    {smartReminders.map(notif => (
                      <div key={notif.id} className={`p-4 border-b transition-colors cursor-pointer group ${
                        theme === 'dark' ? 'border-slate-800/50 hover:bg-slate-800/80' : 'border-blue-50 hover:bg-blue-50/50'
                      }`}>
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`text-sm font-bold ${
                            notif.type === 'urgent' ? 'text-rose-500' : 
                            notif.type === 'warning' ? 'text-amber-500' : 'text-blue-500'
                          }`}>
                            {notif.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium">{notif.time}</span>
                        </div>
                        <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{notif.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* PROFILE DROPDOWN */}
            <div className="relative" ref={profileRef}>
              <div 
                onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 border border-transparent flex items-center justify-center font-bold text-white text-sm shadow-md cursor-pointer hover:shadow-lg hover:scale-105 transition-all overflow-hidden"
              >
                {userProfile.avatar ? (
                  <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  getInitials(userProfile.name)
                )}
              </div>

              {isProfileOpen && (
                <div className={`absolute right-0 mt-3 w-72 border rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
                  theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-blue-100'
                }`}>
                  
                  {/* Header Profile Dropdown */}
                  <div className={`p-4 border-b flex items-center gap-3 ${theme === 'dark' ? 'border-slate-800 bg-slate-800/30' : 'border-blue-50 bg-blue-50/50'}`}>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white text-lg shadow-md overflow-hidden">
                      {userProfile.avatar ? <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" /> : getInitials(userProfile.name)}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className={`text-sm font-bold truncate ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{userProfile.name}</h3>
                      <p className={`text-xs truncate ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{userProfile.email}</p>
                    </div>
                  </div>
                  
                  {/* Body Settings */}
                  <div className="p-2">
                    <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tài khoản</div>
                    <button 
                      onClick={() => { onMenuClick('profile'); setIsProfileOpen(false); }}
                      className={`w-full flex items-center gap-2 text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        theme === 'dark' ? 'text-slate-300 hover:bg-slate-800 hover:text-white' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      Sửa Hồ Sơ
                    </button>
                    
                    <div className="px-3 py-2 mt-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hệ thống</div>
                    
                    {/* NÚT ĐỔI THEME GIAO DIỆN */}
                    <button 
                      onClick={toggleTheme}
                      className={`w-full flex justify-between items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        theme === 'dark' ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-blue-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {theme === 'dark' ? <Moon size={16} className="text-blue-400" /> : <Sun size={16} className="text-amber-500" />}
                        <span>Chế độ hiển thị</span>
                      </div>
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-blue-600' : 'bg-slate-300'}`}>
                        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${theme === 'dark' ? 'left-5' : 'left-1'}`}></div>
                      </div>
                    </button>

                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-2 mx-2"></div>

                    {/* NÚT ĐĂNG XUẤT */}
                    <button 
                      onClick={() => window.location.reload()}
                      className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-lg transition-colors text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10`}
                    >
                      <LogOut size={16} /> Đăng xuất
                    </button>

                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* CÁC PAGE CON (Dashboard) */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>
      </main>

    </div>
  );
}