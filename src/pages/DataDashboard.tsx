import React, { useState } from 'react';
import { 
  Activity, Award, CheckCircle2, Clock, Flame, 
  Target, TrendingUp, BookOpen, Briefcase, Calendar, ChevronRight 
} from 'lucide-react';

export default function DataDashboard() {
  const [timeFilter, setTimeFilter] = useState<'Today' | 'This Week' | 'This Month' | 'This Year'>('This Week');

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500 max-w-7xl mx-auto">
      
      {/* Welcome Section & Time Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight">Life Command Center</h2>
          <p className="text-slate-400 text-sm mt-1">Chào buổi sáng, Phương Anh. Dưới đây là tổng quan nhịp sống của bạn hôm nay.</p>
        </div>

        {/* Dashboard Filter (Today, Week, Month, Year) */}
        <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-2xl shadow-sm">
          {(['Today', 'This Week', 'This Month', 'This Year'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                timeFilter === filter 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
                  : 'text-slate-400 hover:text-slate-200'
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
          icon={<Activity className="text-blue-400" size={22} />}
          gradient="from-blue-500/10 to-indigo-500/10 border-blue-500/20"
        />
        
        <KPICard 
          title="Goal Completion" 
          value="8/10" 
          change="Đạt 80% chỉ tiêu" 
          isPositive={true}
          icon={<Target className="text-emerald-400" size={22} />}
          gradient="from-emerald-500/10 to-teal-500/10 border-emerald-500/20"
        />

        <KPICard 
          title="Study Hours" 
          value="18.5 hrs" 
          change="Mục tiêu: 20 hrs/tuần" 
          isPositive={true}
          icon={<Clock className="text-amber-400" size={22} />}
          gradient="from-amber-500/15 to-orange-500/15 border-amber-500/20"
        />

        <KPICard 
          title="Current Streak" 
          value="14 Days" 
          change="Kỷ lục cá nhân: 21 ngày" 
          isPositive={true}
          icon={<Flame className="text-rose-400" size={22} />}
          gradient="from-rose-500/10 to-pink-500/10 border-rose-500/20"
        />

      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cột Trái & Giữa: Analytics & Charts (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Line Chart / Area Chart Simulation (Study & Work Flow) */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-base font-bold text-white">Hiệu suất tổng thể (Life Progress)</h3>
                <p className="text-xs text-slate-400">Tương quan giữa Học tập, Công việc và Phát triển cá nhân</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl">
                Real-time Data
              </span>
            </div>

            {/* Visual Line Chart Mockup */}
            <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2 border-b border-slate-800">
              {[45, 60, 55, 75, 85, 70, 92].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                  <div className="w-full bg-slate-800/60 rounded-t-xl h-full relative flex items-end">
                    <div 
                      className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-xl transition-all duration-700 group-hover:brightness-125"
                      style={{ height: `${val}%` }}
                    ></div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'][idx]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Habit Heatmap & Task Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Habit Heatmap Card */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Flame size={16} className="text-rose-500" /> Habit Heatmap (Mức độ duy trì)
              </h3>
              <div className="grid grid-cols-7 gap-2 py-3">
                {[...Array(28)].map((_, i) => {
                  const intensity = [0, 1, 2, 3, 4][Math.floor(Math.random() * 5)];
                  const colors = ['bg-slate-800', 'bg-emerald-950', 'bg-emerald-800', 'bg-emerald-600', 'bg-emerald-400'];
                  return (
                    <div 
                      key={i} 
                      className={`h-7 rounded-lg ${colors[intensity]} border border-slate-700/30 transition-transform hover:scale-110 cursor-pointer`}
                      title={`Ngày ${i+1}: Hoàn thành`}
                    ></div>
                  );
                })}
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-3 font-medium">
                <span>Ít hoạt động</span>
                <div className="flex gap-1.5 items-center">
                  <span className="w-2.5 h-2.5 rounded bg-slate-800"></span>
                  <span className="w-2.5 h-2.5 rounded bg-emerald-950"></span>
                  <span className="w-2.5 h-2.5 rounded bg-emerald-800"></span>
                  <span className="w-2.5 h-2.5 rounded bg-emerald-600"></span>
                  <span className="w-2.5 h-2.5 rounded bg-emerald-400"></span>
                </div>
                <span>Cực kỳ năng suất</span>
              </div>
            </div>

            {/* Circular Progress & Project Distribution */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white mb-4">Phân bổ nguồn lực & Dự án</h3>
                <div className="space-y-3">
                  <ProgressBarItem label="SakBih CEX Platform" percent={85} color="bg-blue-500" />
                  <ProgressBarItem label="SmartRoute Optimizer" percent={45} color="bg-indigo-500" />
                  <ProgressBarItem label="Academic Growth (GPA)" percent={92} color="bg-emerald-500" />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-800/60 flex justify-between text-xs text-slate-400 font-medium">
                <span>Trạng thái hệ thống</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">● Đồng bộ hoàn tất</span>
              </div>
            </div>

          </div>

        </div>

        {/* Cột Phải: Today's Schedule & Habits */}
        <div className="space-y-6">
          
          {/* Today's Tasks & Schedule */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-sm font-bold text-white">Lịch trình & Tác vụ hôm nay</h3>
              <span className="text-xs font-bold text-blue-400 cursor-pointer hover:underline">Chi tiết</span>
            </div>

            <div className="space-y-3">
              <TaskItem title="Hoàn thành Database CEX" time="09:00 AM" category="Work" completed={true} />
              <TaskItem title="Ôn tập Mô hình Black-Litterman" time="02:00 PM" category="Study" completed={false} />
              <TaskItem title="Chạy bộ 3km duy trì thói quen" time="05:30 PM" category="Grow" completed={false} />
            </div>
          </div>

          {/* Quick Life Flow Link Card */}
          <div className="bg-gradient-to-br from-blue-900/40 via-indigo-900/30 to-purple-900/40 border border-blue-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-base font-bold text-white mb-2">LifeOS Data Pipeline</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Dữ liệu từ Học tập, Dự án và Thói quen đang tự động hội tụ về trung tâm điều hành để tối ưu hiệu suất của bạn.
              </p>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                <span>Khám phá phân hệ chuyên sâu</span>
                <ChevronRight size={14} />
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
    <div className={`bg-slate-900/60 backdrop-blur-xl border rounded-3xl p-5 shadow-xl transition-all hover:border-slate-700 relative overflow-hidden ${gradient}`}>
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className="p-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/50 shadow-sm">
          {icon}
        </div>
      </div>
      <h3 className="text-3xl font-black text-white tracking-tight mb-2">{value}</h3>
      <p className={`text-xs font-bold flex items-center gap-1 ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
        <span>{change}</span>
      </p>
    </div>
  );
}

function ProgressBarItem({ label, percent, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs font-bold mb-1.5">
        <span className="text-slate-300">{label}</span>
        <span className="text-slate-400">{percent}%</span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
}

function TaskItem({ title, time, category, completed }: any) {
  return (
    <div className="flex items-center gap-3 p-3.5 bg-slate-800/40 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all">
      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-600 bg-slate-800'}`}>
        {completed && <CheckCircle2 size={14} />}
      </div>
      <div className="flex-1 overflow-hidden">
        <p className={`text-xs font-bold truncate ${completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{title}</p>
        <span className="text-[10px] text-slate-400 font-medium">{time} • <strong className="text-blue-400">{category}</strong></span>
      </div>
    </div>
  );
}