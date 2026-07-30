import React, { useState } from 'react';
import { Hexagon, AlertCircle, Sprout, CheckCircle2 } from 'lucide-react';

export default function Login({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  // States dùng chung
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // States dành riêng cho form đăng ký
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  
  // Trạng thái thông báo
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (isLoginMode) {
      // --- XỬ LÝ ĐĂNG NHẬP ---
      
      // 1. Kiểm tra tài khoản Demo (luôn cho phép đăng nhập)
      if (email === 'a@gmail.com' && password === '123456') {
        onLoginSuccess();
        return;
      }

      // 2. Kiểm tra tài khoản người dùng đã đăng ký
      const users = JSON.parse(localStorage.getItem('lifeos_users') || '[]');
      const foundUser = users.find((u: any) => u.email === email && u.password === password);

      if (foundUser) {
        // Nếu đúng tài khoản mới: Lưu thông tin profile để Header (Layout) hiển thị đúng tên
        const userProfile = {
          fullName: foundUser.fullName,
          dob: foundUser.dob,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${foundUser.fullName}` // Avatar chữ cái đầu
        };
        
        // Để đảm bảo "các module chưa có dữ liệu gì", ta xóa các data cũ và chỉ giữ lại tài khoản
        const savedUsers = localStorage.getItem('lifeos_users');
        const savedTheme = localStorage.getItem('theme'); // Giữ lại theme nếu có
        
        localStorage.clear(); // Xóa sạch rác/dữ liệu của tài khoản cũ
        
        if (savedUsers) localStorage.setItem('lifeos_users', savedUsers);
        if (savedTheme) localStorage.setItem('theme', savedTheme);
        localStorage.setItem('lifeos_profile', JSON.stringify(userProfile));

        onLoginSuccess();
      } else {
        setError('Email hoặc mật khẩu không chính xác!');
      }

    } else {
      // --- XỬ LÝ ĐĂNG KÝ ---
      
      // 1. Kiểm tra định dạng đuôi email
      if (!email.toLowerCase().endsWith('@gmail.com')) {
        setError('Vui lòng sử dụng địa chỉ email có đuôi @gmail.com');
        return;
      }
      
      // 2. Kiểm tra xác nhận mật khẩu
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận không trùng khớp!');
        return;
      }
      
      // 3. Kiểm tra định dạng ngày sinh (dd/mm/yyyy)
      const dobRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/\d{4}$/;
      if (!dobRegex.test(dob)) {
        setError('Ngày sinh phải có định dạng dd/mm/yyyy (Ví dụ: 15/05/2006)');
        return;
      }

      // 4. Kiểm tra xem email đã được đăng ký trước đó chưa
      const users = JSON.parse(localStorage.getItem('lifeos_users') || '[]');
      const isEmailExist = users.some((u: any) => u.email === email);
      
      if (isEmailExist || email === 'a@gmail.com') {
        setError('Email này đã được đăng ký!');
        return;
      }

      // 5. Lưu tài khoản mới vào localStorage
      const newUser = { email, password, fullName, dob };
      users.push(newUser);
      localStorage.setItem('lifeos_users', JSON.stringify(users));

      setSuccess('Tạo tài khoản thành công! Vui lòng đăng nhập.');
      setIsLoginMode(true);
      
      // Xóa form sau khi đăng ký
      setPassword('');
      setConfirmPassword('');
      setFullName('');
      setDob('');
    }
  };

  const handleToggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setSuccess('');
    // Xóa sạch dữ liệu khi chuyển tab
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setDob('');
  };

  return (
    <div className="flex min-h-screen bg-[#0d1117] text-slate-300 font-sans selection:bg-blue-500/30 selection:text-white">
      {/* Left Side: Graphic / Intro */}
      <div className="hidden lg:flex w-[55%] relative overflow-hidden bg-[#010409] items-center justify-center border-r border-slate-800">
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
              <Hexagon size={28} className="text-black" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {isLoginMode ? "Đăng nhập vào LifeOS" : "Bắt đầu hành trình mới"}
            </h2>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/50 rounded-lg flex items-center gap-2 text-emerald-400 text-sm">
              <CheckCircle2 size={16} />
              <span>{success}</span>
            </div>
          )}

          <div className="bg-[#161b22] border border-slate-700/60 p-6 rounded-2xl shadow-xl">
            <form className="space-y-4" onSubmit={handleSubmit}>
              
              {/* CÁC TRƯỜNG DÀNH CHO FORM ĐĂNG KÝ */}
              {!isLoginMode && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      Họ và Tên
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nhập họ và tên đầy đủ"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      Ngày sinh (D.O.B)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="dd/mm/yyyy"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </>
              )}

              {/* TRƯỜNG DÙNG CHUNG (Email & Mật khẩu) */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Địa chỉ Email
                </label>
                <input
                  type="email"
                  required
                  placeholder={!isLoginMode ? "email@gmail.com" : ""}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>

              <div className="relative">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-slate-300">
                    Mật khẩu
                  </label>
                  {isLoginMode && (
                    <a href="#" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Quên mật khẩu?
                    </a>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>

              {/* XÁC NHẬN MẬT KHẨU (Chỉ hiển thị khi Đăng ký) */}
              {!isLoginMode && (
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Xác nhận mật khẩu
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#0d1117] border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#238636] hover:bg-[#2ea043] text-white font-bold py-2.5 px-4 rounded-lg transition-colors border border-white/10 shadow-sm mt-4"
              >
                {isLoginMode ? "Đăng nhập" : "Tạo tài khoản"}
              </button>
            </form>
          </div>

          <div className="mt-6 border border-slate-700/60 p-4 rounded-xl text-center text-sm text-slate-400 bg-[#161b22]/50">
            {isLoginMode ? "Mới biết đến LifeOS? " : "Đã có tài khoản? "}
            <button
              onClick={handleToggleMode}
              className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              {isLoginMode ? "Tạo tài khoản." : "Đăng nhập ngay."}
            </button>
          </div>
          
          {isLoginMode && (
            <div className="mt-4 text-center">
              <p className="text-xs text-slate-500 font-medium">
                Tài khoản demo: <strong className="text-slate-300">a@gmail.com</strong> / <strong className="text-slate-300">123456</strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}