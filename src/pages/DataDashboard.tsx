import React, { useState } from 'react';
import { 
  Activity, Award, CheckCircle2, Clock, Flame, 
  Target, TrendingUp, BookOpen, Briefcase, Calendar, ChevronRight 
} from 'lucide-react';

export default function DataDashboard() {
  const [timeFilter, setTimeFilter] = useState<'Today' | 'This Week' | 'This Month' | 'This Year'>('This Week');

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      
      {/* Background Image Đồng bộ */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

      <div className="relative z-10 p-6 md:p-8 flex flex-col h-full space-y-8 overflow-y-auto custom-scrollbar">
        
        {/* Welcome Section & Time Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Life Command Center</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">Chào buổi sáng, Phương Anh. Dưới đây là tổng quan nhịp sống của bạn hôm nay.</p>
          </div>

          {/* Dashboard Filter (Today, Week, Month, Year) */}
          <div className="flex bg-white/80 dark:bg-slate-900 border border-[#FE9EC7]/50 dark:border-slate-800 p-1.5 rounded-2xl shadow-sm dark:shadow-none transition-colors">
            {(['Today', 'This Week', 'This Month', 'This Year'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setTimeFilter(filter)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  timeFilter === filter 
                    ? 'bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-pink-50 dark:hover:bg-slate-800/50'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <KPICard 
            title="Productivity Score" 
            value="92.4%" 
            change="+4.2% so với kỳ trước" 
            isPositive={true}
            icon={<Activity className="text-blue-500 dark:text-blue-400" size={22} />}
            gradient="bg-blue-50 dark:bg-transparent dark:from-blue-500/10 dark:to-indigo-500/10 border-blue-100 dark:border-blue-500/20"
          />
          
          <KPICard 
            title="Goal Completion" 
            value="8/10" 
            change="Đạt 80% chỉ tiêu" 
            isPositive={true}
            icon={<Target className="text-emerald-500 dark:text-emerald-400" size={22} />}
            gradient="bg-emerald-50 dark:bg-transparent dark:from-emerald-500/10 dark:to-teal-500/10 border-emerald-100 dark:border-emerald-500/20"
          />

          <KPICard 
            title="Study Hours" 
            value="18.5 hrs" 
            change="Mục tiêu: 20 hrs/tuần" 
            isPositive={true}
            icon={<Clock className="text-amber-500 dark:text-amber-400" size={22} />}
            gradient="bg-amber-50 dark:bg-transparent dark:from-amber-500/15 dark:to-orange-500/15 border-amber-100 dark:border-amber-500/20"
          />

          <KPICard 
            title="Current Streak" 
            value="14 Days" 
            change="Kỷ lục cá nhân: 21 ngày" 
            isPositive={true}
            icon={<Flame className="text-rose-500 dark:text-rose-400" size={22} />}
            gradient="bg-rose-50 dark:bg-transparent dark:from-rose-500/10 dark:to-pink-500/10 border-rose-100 dark:border-rose-500/20"
          />

        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Cột Trái & Giữa: Analytics & Charts (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Line Chart / Area Chart Simulation (Study & Work Flow) */}
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl transition-colors">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white transition-colors">Hiệu suất tổng thể (Life Progress)</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">Tương quan giữa Học tập, Công việc và Phát triển cá nhân</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-pink-100 dark:bg-blue-500/10 text-pink-600 dark:text-blue-400 border border-pink-200 dark:border-blue-500/20 rounded-xl transition-colors">
                  Real-time Data
                </span>
              </div>

              {/* Visual Line Chart Mockup */}
              <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2 border-b border-pink-100 dark:border-slate-800 transition-colors">
                {[45, 60, 55, 75, 85, 70, 92].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                    <div className="w-full bg-pink-50 dark:bg-slate-800/60 rounded-t-xl h-full relative flex items-end transition-colors">
                      <div 
                        className="w-full bg-gradient-to-t from-[#FE9EC7] to-pink-400 dark:from-blue-600 dark:to-indigo-500 rounded-t-xl transition-all duration-700 group-hover:brightness-110"
                        style={{ height: `${val}%` }}
                      ></div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 transition-colors">
                      {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'][idx]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Habit Heatmap & Task Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Habit Heatmap Card */}
              <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl transition-colors">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 transition-colors">
                  <Flame size={16} className="text-rose-500" /> Habit Heatmap (Mức độ duy trì)
                </h3>
                <div className="grid grid-cols-7 gap-2 py-3">
                  {[...Array(28)].map((_, i) => {
                    const intensity = [0, 1, 2, 3, 4][Math.floor(Math.random() * 5)];
                    const colors = [
                      'bg-slate-100 dark:bg-slate-800', 
                      'bg-pink-200 dark:bg-emerald-950', 
                      'bg-pink-300 dark:bg-emerald-800', 
                      'bg-pink-400 dark:bg-emerald-600', 
                      'bg-pink-500 dark:bg-emerald-400'
                    ];
                    return (
                      <div 
                        key={i} 
                        className={`h-7 rounded-lg ${colors[intensity]} border border-transparent dark:border-slate-700/30 transition-transform hover:scale-110 cursor-pointer`}
                        title={`Ngày ${i+1}: Hoàn thành`}
                      ></div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 mt-3 font-medium transition-colors">
                  <span>Ít hoạt động</span>
                  <div className="flex gap-1.5 items-center">
                    <span className="w-2.5 h-2.5 rounded bg-slate-100 dark:bg-slate-800"></span>
                    <span className="w-2.5 h-2.5 rounded bg-pink-200 dark:bg-emerald-950"></span>
                    <span className="w-2.5 h-2.5 rounded bg-pink-300 dark:bg-emerald-800"></span>
                    <span className="w-2.5 h-2.5 rounded bg-pink-400 dark:bg-emerald-600"></span>
                    <span className="w-2.5 h-2.5 rounded bg-pink-500 dark:bg-emerald-400"></span>
                  </div>
                  <span>Cực kỳ năng suất</span>
                </div>
              </div>

              {/* Circular Progress & Project Distribution */}
              <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between transition-colors">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 transition-colors">Phân bổ nguồn lực & Dự án</h3>
                  <div className="space-y-3">
                    <ProgressBarItem label="SakBih CEX Platform" percent={85} color="bg-blue-400 dark:bg-blue-500" />
                    <ProgressBarItem label="SmartRoute Optimizer" percent={45} color="bg-[#FE9EC7] dark:bg-indigo-500" />
                    <ProgressBarItem label="Academic Growth (GPA)" percent={92} color="bg-emerald-400 dark:bg-emerald-500" />
                  </div>
                </div>
                <div className="pt-4 border-t border-pink-100 dark:border-slate-800/60 flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">
                  <span>Trạng thái hệ thống</span>
                  <span className="text-emerald-500 dark:text-emerald-400 font-bold flex items-center gap-1 transition-colors">● Đồng bộ hoàn tất</span>
                </div>
              </div>

            </div>

          </div>

          {/* Cột Phải: Today's Schedule & Habits */}
          <div className="space-y-6">
            
            {/* Today's Tasks & Schedule */}
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl transition-colors">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white transition-colors">Lịch trình & Tác vụ hôm nay</h3>
                <span className="text-xs font-bold text-pink-500 dark:text-blue-400 cursor-pointer hover:underline transition-colors">Chi tiết</span>
              </div>

              <div className="space-y-3">
                <TaskItem title="Hoàn thành Database CEX" time="09:00 AM" category="Work" completed={true} />
                <TaskItem title="Ôn tập Mô hình Black-Litterman" time="02:00 PM" category="Study" completed={false} />
                <TaskItem title="Chạy bộ 3km duy trì thói quen" time="05:30 PM" category="Grow" completed={false} />
              </div>
            </div>

            {/* Quick Life Flow Link Card */}
            <div className="bg-gradient-to-br from-pink-100 via-rose-50 to-pink-100 dark:from-blue-900/40 dark:via-indigo-900/30 dark:to-purple-900/40 border border-pink-200 dark:border-blue-500/20 rounded-3xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden transition-colors">
              <div className="relative z-10">
                <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2 transition-colors">LifeOS Data Pipeline</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4 transition-colors">
                  Dữ liệu từ Học tập, Dự án và Thói quen đang tự động hội tụ về trung tâm điều hành để tối ưu hiệu suất của bạn.
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-pink-600 dark:text-blue-400 transition-colors">
                  <span>Khám phá phân hệ chuyên sâu</span>
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

// Sub-components nội bộ cho Dashboard gọn gàng
function KPICard({ title, value, change, isPositive, icon, gradient }: any) {
  return (
    <div className={`bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border rounded-3xl p-5 shadow-sm dark:shadow-xl transition-all hover:shadow-md dark:hover:border-slate-700 relative overflow-hidden dark:bg-gradient-to-br ${gradient}`}>
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">{title}</span>
        <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-pink-100 dark:border-slate-700/50 shadow-sm dark:shadow-none transition-colors">
          {icon}
        </div>
      </div>
      <h3 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight mb-2 transition-colors">{value}</h3>
      <p className={`text-xs font-bold flex items-center gap-1 transition-colors ${isPositive ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
        <span>{change}</span>
      </p>
    </div>
  );
}

function ProgressBarItem({ label, percent, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs font-bold mb-1.5">
        <span className="text-slate-600 dark:text-slate-300 transition-colors">{label}</span>
        <span className="text-slate-700 dark:text-slate-400 transition-colors">{percent}%</span>
      </div>
      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden transition-colors">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
}

function TaskItem({ title, time, category, completed }: any) {
  return (
    <div className="flex items-center gap-3 p-3.5 bg-white dark:bg-slate-800/40 border border-pink-100 dark:border-slate-800 rounded-2xl hover:border-pink-200 dark:hover:border-slate-700 transition-all shadow-sm dark:shadow-none">
      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-800'}`}>
        {completed && <CheckCircle2 size={14} />}
      </div>
      <div className="flex-1 overflow-hidden">
        <p className={`text-xs font-bold truncate transition-colors ${completed ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200'}`}>{title}</p>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium transition-colors">{time} • <strong className="text-pink-500 dark:text-blue-400 transition-colors">{category}</strong></span>
      </div>
    </div>
  );
}