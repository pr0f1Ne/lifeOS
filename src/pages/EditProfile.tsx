import React, { useState, useRef, useEffect } from 'react';
import { 
  User, Camera, Calendar, Shield, 
  KeyRound, CheckCircle2, AlertTriangle, Save, Lock 
} from 'lucide-react';

export default function EditProfile() {
  // Khởi tạo state từ localStorage để dữ liệu không bị mất khi load lại trang
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('lifeos_profile');
    return saved ? JSON.parse(saved) : {
      fullName: 'Phương Anh', 
      dob: '2006-05-15',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PA'
    };
  });

  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success'|'error' }>({ show: false, message: '', type: 'success' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success'|'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile((prev: any) => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.fullName.trim()) {
      showToast('Họ tên không được để trống!', 'error');
      return;
    }
    
    // Lưu vào LocalStorage
    localStorage.setItem('lifeos_profile', JSON.stringify(profile));
    
    // Phát ra sự kiện báo cho Layout biết profile đã thay đổi để cập nhật Header
    window.dispatchEvent(new Event('profileUpdated'));

    showToast('Cập nhật thông tin cá nhân thành công!', 'success');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.oldPassword !== '123456') {
      showToast('Mật khẩu cũ không chính xác!', 'error');
      return;
    }
    if (passwords.newPassword.length < 6) {
      showToast('Mật khẩu mới phải có ít nhất 6 ký tự!', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('Xác nhận mật khẩu không khớp!', 'error');
      return;
    }

    showToast('Đổi mật khẩu thành công!', 'success');
    setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/5 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>
      
      <div className="relative z-10 flex flex-col h-full h-[calc(100vh-100px)] overflow-y-auto p-6 space-y-6 custom-scrollbar">
        
        {/* HEADER */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-pink-100 dark:bg-slate-800 text-pink-500 dark:text-blue-400 rounded-xl">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 dark:text-white">Chỉnh sửa Hồ sơ</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Quản lý thông tin cá nhân và bảo mật tài khoản</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CỘT 1: THÔNG TIN CÁ NHÂN */}
          <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <User size={20} className="text-pink-500 dark:text-blue-400" /> Thông tin chung
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Avatar Section */}
              <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-pink-200 dark:border-slate-700 rounded-2xl bg-white/50 dark:bg-slate-950/50">
                <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                  <img 
                    src={profile.avatar} 
                    alt="Avatar" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-800 shadow-md group-hover:opacity-70 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={24} className="text-white drop-shadow-md" />
                  </div>
                  <div className="absolute bottom-0 right-0 p-1.5 bg-[#FE9EC7] dark:bg-blue-500 rounded-full text-slate-900 dark:text-white shadow-sm border-2 border-white dark:border-slate-800">
                    <Camera size={12} />
                  </div>
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleAvatarChange} 
                  className="hidden" 
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-medium">Nhấn vào ảnh để thay đổi</p>
              </div>

              {/* Form Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Họ và Tên</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      value={profile.fullName}
                      onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                      className="w-full pl-11 pr-4 py-3 bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Ngày sinh (D.O.B)</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="date" 
                      value={profile.dob}
                      onChange={(e) => setProfile({...profile, dob: e.target.value})}
                      className="w-full pl-11 pr-4 py-3 bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-pink-100 dark:border-slate-800">
                <button type="submit" className="w-full sm:w-auto px-6 py-2.5 bg-slate-800 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm">
                  <Save size={16} /> Lưu thông tin
                </button>
              </div>
            </form>
          </div>

          {/* CỘT 2: BẢO MẬT & ĐỔI MẬT KHẨU */}
          <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-3xl p-6 shadow-sm h-fit">
            <h2 className="text-lg font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Shield size={20} className="text-rose-500" /> Bảo mật
            </h2>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Mật khẩu cũ</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})}
                    placeholder="Nhập mật khẩu hiện tại"
                    className="w-full pl-11 pr-4 py-3 bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-rose-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Mật khẩu mới</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                    placeholder="Mật khẩu mới (Tối thiểu 6 ký tự)"
                    className="w-full pl-11 pr-4 py-3 bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-rose-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Xác nhận mật khẩu mới</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full pl-11 pr-4 py-3 bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-rose-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-pink-100 dark:border-slate-800">
                <button type="submit" className="w-full px-6 py-2.5 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors flex items-center justify-center gap-2 shadow-sm shadow-rose-500/20">
                  <Shield size={16} /> Đổi mật khẩu
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* TOAST NOTIFICATION */}
        {toast.show && (
          <div className={`fixed bottom-6 right-6 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in duration-300 z-50 border ${
            toast.type === 'success' 
              ? 'bg-emerald-50 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' 
              : 'bg-rose-50 dark:bg-slate-800 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span className="text-sm font-bold">{toast.message}</span>
          </div>
        )}

      </div>
    </div>
  );
}