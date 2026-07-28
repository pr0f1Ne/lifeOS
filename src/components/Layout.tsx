import React, { useState, useEffect, useRef } from 'react';
import GlobalSearch from './GlobalSearch';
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
  Github
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeMenu: string;
  onMenuClick: (menu: string) => void;
}

export default function Layout({ children, activeMenu, onMenuClick }: LayoutProps) {
  // --- STATE: Xác thực người dùng ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);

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
  const [userProfile, setUserProfile] = useState({
    name: 'Phương Anh',
    email: 'phuonganh@lifeos.com',
    avatar: '' 
  });

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editForm, setEditForm] = useState(userProfile);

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm({ ...editForm, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    setUserProfile(editForm);
    setIsEditProfileOpen(false);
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

  // ==========================================
  // GIAO DIỆN AUTHENTICATION (GIỐNG GITHUB)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen bg-[#0d1117] text-slate-300 font-sans selection:bg-blue-500/30 selection:text-white">
        
        {/* Left Side: Graphic / Intro */}
        <div className="hidden lg:flex w-[55%] relative overflow-hidden bg-[#010409] items-center justify-center border-r border-slate-800">
           {/* Background Glows */}
           <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none"></div>
           <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen"></div>
           
           <div className="relative z-10 p-16 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50 text-slate-300 text-xs font-bold uppercase tracking-wider mb-6">
                <Sprout size={14} className="text-emerald-400" /> LifeOS Beta 1.0
              </div>
              <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 leading-tight tracking-tight">
                Nơi mọi dữ liệu <br /> hội tụ thành <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Hành Động.</span>
              </h1>
              <p className="text-lg text-slate-400 leading-relaxed mb-8">
                LifeOS là trung tâm điều hành cuộc sống cá nhân, kết nối mượt mà giữa tiến độ dự án, mục tiêu học tập và lộ trình phát triển bản thân.
              </p>
           </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-[45%] flex flex-col items-center justify-center p-8 bg-[#0d1117] relative">
           <div className="w-full max-w-[400px]">
              
              <div className="text-center mb-8">
                 <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-white/10">
                   <Github size={28} className="text-black" />
                 </div>
                 <h2 className="text-2xl font-bold text-white tracking-tight">
                   {isLoginMode ? 'Đăng nhập vào LifeOS' : 'Bắt đầu hành trình mới'}
                 </h2>
              </div>

              <div className="bg-[#161b22] border border-slate-700/60 p-6 rounded-2xl shadow-xl">
                 <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsAuthenticated(true); }}>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Địa chỉ Email</label>
                      <input 
                         type="email" 
                         required
                         className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>
                    
                    <div className="relative">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-semibold text-slate-300">Mật khẩu</label>
                        {isLoginMode && <a href="#" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">Quên mật khẩu?</a>}
                      </div>
                      <input 
                         type="password" 
                         required
                         className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      />
                    </div>

                    <button 
                       type="submit" 
                       className="w-full bg-[#238636] hover:bg-[#2ea043] text-white font-bold py-2.5 px-4 rounded-lg transition-colors border border-white/10 shadow-sm mt-2"
                    >
                       {isLoginMode ? 'Sign in' : 'Sign up'}
                    </button>
                 </form>
              </div>

              <div className="mt-6 border border-slate-700/60 p-4 rounded-xl text-center text-sm text-slate-400 bg-[#161b22]/50">
                 {isLoginMode ? 'Mới biết đến LifeOS? ' : 'Đã có tài khoản? '}
                 <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                    {isLoginMode ? 'Tạo tài khoản.' : 'Đăng nhập ngay.'}
                 </button>
              </div>

           </div>
        </div>

      </div>
    );
  }

  // ==========================================
  // GIAO DIỆN CHÍNH CỦA ỨNG DỤNG (KHI ĐÃ LOGIN)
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
                      onClick={() => { setIsEditProfileOpen(true); setIsProfileOpen(false); setEditForm(userProfile); }}
                      className={`w-full flex items-center gap-2 text-left px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        theme === 'dark' ? 'text-slate-300 hover:bg-slate-800 hover:text-white' : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      Cài đặt thông tin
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
                      onClick={() => { setIsProfileOpen(false); setIsAuthenticated(false); }}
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

      {/* ========================================= */}
      {/* MODAL EDIT PROFILE */}
      {/* ========================================= */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className={`border rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${
            theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-blue-100'
          }`}>
            <div className={`flex justify-between items-center p-5 border-b ${theme === 'dark' ? 'border-slate-800 bg-slate-800/30' : 'border-blue-50 bg-slate-50/50'}`}>
              <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Edit Profile</h2>
              <button onClick={() => setIsEditProfileOpen(false)} className={`p-1.5 rounded-lg transition-colors ${theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}>
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 border-4 border-white/10 flex items-center justify-center font-bold text-white text-3xl shadow-xl overflow-hidden">
                     {editForm.avatar ? (
                       <img src={editForm.avatar} alt="Avatar Preview" className="w-full h-full object-cover" />
                     ) : (
                       getInitials(editForm.name)
                     )}
                  </div>
                  <label htmlFor="avatar-upload" className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity">
                    <Camera size={20} className="text-white mb-1" />
                    <span className="text-[10px] font-bold text-white uppercase">Sửa</span>
                  </label>
                  <input type="file" id="avatar-upload" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </div>
                <p className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Nhấn vào ảnh để đổi Avatar</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-xs font-bold mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Tên hiển thị</label>
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border border-slate-800 text-white placeholder-slate-600' 
                        : 'bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400'
                    }`} 
                  />
                </div>
                <div>
                  <label className={`block text-xs font-bold mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Địa chỉ Email</label>
                  <input 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className={`w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border border-slate-800 text-white placeholder-slate-600' 
                        : 'bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400'
                    }`} 
                  />
                </div>
              </div>
            </div>

            <div className={`flex justify-end gap-3 p-5 border-t ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-blue-50 bg-slate-50'}`}>
              <button 
                onClick={() => setIsEditProfileOpen(false)} 
                className={`px-5 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                  theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-200'
                }`}
              >
                Hủy bỏ
              </button>
              <button 
                onClick={handleSaveProfile} 
                className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/30"
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}