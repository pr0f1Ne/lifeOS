import React from 'react';
import { Briefcase, GraduationCap, Sprout } from 'lucide-react';

interface WelcomeProps {
  onSelect: (path: string) => void;
}

export default function Welcome({ onSelect }: WelcomeProps) {
  return (
    <div 
      className="min-h-screen relative overflow-hidden flex items-center justify-center font-sans p-4 bg-slate-900 bg-cover bg-center"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=2072&auto=format&fit=crop")' }}
    >
      {/* Lớp phủ (Overlay) tối màu + làm mờ nhẹ để làm nổi bật khối Popup và đề phòng ảnh lỗi */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
      
      {/* Khối Popup chính (Glassmorphism) */}
      <div className="bg-white/95 backdrop-blur-xl p-8 md:p-12 rounded-[2rem] shadow-2xl border border-white/50 max-w-5xl w-full z-10 animate-in zoom-in-95 duration-500">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-4 tracking-tight">
            Chào mừng đến với LifeOS
          </h1>
          <p className="text-slate-500 text-lg">Hệ điều hành cuộc sống của bạn. Hôm nay bạn muốn tập trung vào điều gì?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Thẻ Personal Growth */}
          <button 
            onClick={() => onSelect('personal')}
            className="group bg-white rounded-2xl p-8 border border-slate-200 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 text-left flex flex-col items-center text-center hover:-translate-y-1"
          >
            <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-emerald-100">
              <Sprout size={36} className="text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">Personal Growth</h3>
            <p className="text-sm text-slate-500 leading-relaxed">Xây dựng thói quen, theo dõi mục tiêu và chăm sóc "Life Garden" của riêng bạn.</p>
          </button>

          {/* Thẻ Study */}
          <button 
            onClick={() => onSelect('study')}
            className="group bg-white rounded-2xl p-8 border border-slate-200 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 text-left flex flex-col items-center text-center hover:-translate-y-1"
          >
            <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-amber-100">
              <GraduationCap size={36} className="text-amber-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">Study Dashboard</h3>
            <p className="text-sm text-slate-500 leading-relaxed">Quản lý tín chỉ, lịch học, ôn thi và theo dõi sát sao điểm trung bình tích lũy (GPA).</p>
          </button>

          {/* Thẻ Project */}
          <button 
            onClick={() => onSelect('project')}
            className="group bg-white rounded-2xl p-8 border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 text-left flex flex-col items-center text-center hover:-translate-y-1"
          >
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm border border-blue-100">
              <Briefcase size={36} className="text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">Work & Projects</h3>
            <p className="text-sm text-slate-500 leading-relaxed">Điều phối công việc, quản lý bảng Kanban và theo dõi tiến độ các dự án kỹ thuật.</p>
          </button>
        </div>
      </div>
    </div>
  );
}