import { useState, useMemo, useEffect } from 'react';
import { 
  Activity, Clock, Flame, Target, X
} from 'lucide-react';

export default function DataDashboard() {
  const [timeFilter, setTimeFilter] = useState<'Today' | 'This Week' | 'This Month' | 'This Year'>('This Week');
  
  // Logic xác định thời điểm trong ngày
  const currentHour = new Date().getHours();
  let timeOfDay = "buổi tối";
  if (currentHour >= 4 && currentHour < 10) {
    timeOfDay = "buổi sáng";
  } else if (currentHour >= 10 && currentHour < 13) {
    timeOfDay = "buổi trưa";
  } else if (currentHour >= 13 && currentHour < 18) {
    timeOfDay = "buổi chiều";
  }

  // Khởi tạo các mốc thời gian để test filter
  const todayStr = new Date().toISOString().split('T')[0];
  const getPastDateStr = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() - days);
      return d.toISOString().split('T')[0];
  };

  // --- STATE: QUẢN LÝ TASK (BỔ SUNG THÊM THUỘC TÍNH DATE) ---
  const [tasks] = useState([
    { id: 't-1', title: 'Hoàn thành Database CEX', time: '09:00 AM', category: 'Work', completed: true, date: todayStr },
    { id: 't-2', title: 'Ôn tập Mô hình Black-Litterman', time: '02:00 PM', category: 'Study', completed: false, date: todayStr },
    { id: 't-3', title: 'Chạy bộ 3km duy trì thói quen', time: '05:30 PM', category: 'Grow', completed: false, date: getPastDateStr(2) },
    { id: 't-4', title: 'Đọc tài liệu React', time: '08:00 PM', category: 'Study', completed: true, date: getPastDateStr(15) },
    { id: 't-5', title: 'Họp nhóm đồ án', time: '10:00 AM', category: 'Work', completed: false, date: todayStr },
  ]);

  const [isTasksModalOpen, setIsTasksModalOpen] = useState(false);

  // Sắp xếp task hiển thị ra màn hình
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.completed === b.completed) return 0;
      return a.completed ? 1 : -1; 
    });
  }, [tasks]);

  const top3Tasks = sortedTasks.slice(0, 3);

  // --- LOGIC: TÍNH TOÁN TASK THEO BỘ LỌC THỜI GIAN ---
  const filteredTasksForKPI = useMemo(() => {
    const now = new Date();
    return tasks.filter(task => {
      const taskDate = new Date(task.date);
      if (timeFilter === 'Today') {
        return taskDate.toDateString() === now.toDateString();
      } else if (timeFilter === 'This Week') {
        const diffTime = Math.abs(now.getTime() - taskDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7;
      } else if (timeFilter === 'This Month') {
        return taskDate.getMonth() === now.getMonth() && taskDate.getFullYear() === now.getFullYear();
      } else if (timeFilter === 'This Year') {
        return taskDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [tasks, timeFilter]);

  const completedTasksCount = filteredTasksForKPI.filter(t => t.completed).length;
  const totalFilteredTasks = filteredTasksForKPI.length;
  const taskCompletionPercent = totalFilteredTasks > 0 ? Math.round((completedTasksCount / totalFilteredTasks) * 100) : 0;

  // --- LOGIC: ĐỒNG BỘ DỮ LIỆU TỪ LOCAL STORAGE ---
  const [streak, setStreak] = useState(1);
  const [actualStudyHours, setActualStudyHours] = useState(0);
  const [aimStudyHours, setAimStudyHours] = useState(20);

  useEffect(() => {
    const handleStorageChange = () => {
      // Lấy Streak thực tế từ PersonalDashboard
      const savedStreak = localStorage.getItem('lifeos_streak');
      if (savedStreak) setStreak(parseInt(savedStreak, 10));

      // Lấy giờ học từ StudyDashboard
      const savedStudyHours = localStorage.getItem('lifeos_totalStudyHours');
      if (savedStudyHours) setActualStudyHours(parseFloat(savedStudyHours));

      const savedAimHours = localStorage.getItem('lifeos_totalAimStudyHours');
      if (savedAimHours) setAimStudyHours(parseFloat(savedAimHours));
    };

    handleStorageChange();
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

      <div className="relative z-10 p-6 md:p-8 flex flex-col h-full space-y-8 overflow-y-auto custom-scrollbar">
        
        {/* Welcome Section & Time Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight transition-colors">Life Command Center</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">
              Xin chào {timeOfDay}, Phương Anh. Cùng xem tiến độ mục tiêu và hiệu suất học tập, làm việc của bạn nhé!
            </p>
          </div>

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
            title="Task Completion" 
            value={`${completedTasksCount} / ${totalFilteredTasks}`} 
            change={`Đạt ${taskCompletionPercent}% hoàn thành`} 
            isPositive={true}
            icon={<Target className="text-emerald-500 dark:text-emerald-400" size={22} />}
            gradient="bg-emerald-50 dark:bg-transparent dark:from-emerald-500/10 dark:to-teal-500/10 border-emerald-100 dark:border-emerald-500/20"
          />

          <KPICard 
            title="Study Hours" 
            value={`${actualStudyHours.toFixed(1)} hrs`} 
            change={`Mục tiêu: ${aimStudyHours} hrs`} 
            isPositive={true}
            icon={<Clock className="text-amber-500 dark:text-amber-400" size={22} />}
            gradient="bg-amber-50 dark:bg-transparent dark:from-amber-500/15 dark:to-orange-500/15 border-amber-100 dark:border-amber-500/20"
          />

          <KPICard 
            title="Current Streak" 
            value={`${streak} Days`} 
            change="Kiên trì là chìa khóa thành công" 
            isPositive={true}
            icon={<Flame className="text-rose-500 dark:text-rose-400" size={22} />}
            gradient="bg-rose-50 dark:bg-transparent dark:from-rose-500/10 dark:to-pink-500/10 border-rose-100 dark:border-rose-500/20"
          />

        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          
          {/* Cột Trái & Giữa: Analytics & Charts (2 cols) */}
          <div className="lg:col-span-2 space-y-6 flex flex-col">
            
            {/* Stacked Bar Chart */}
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl transition-colors">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white transition-colors">Hiệu suất tổng thể (Life Progress)</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">Tương quan giữa Học tập, Công việc và Phát triển cá nhân</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <span className="text-xs font-bold px-3 py-1 bg-pink-100 dark:bg-blue-500/10 text-pink-600 dark:text-blue-400 border border-pink-200 dark:border-blue-500/20 rounded-xl transition-colors">
                    Real-time Data
                  </span>
                  <div className="flex gap-2.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 transition-colors">
                    <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-blue-600 to-purple-400 shadow-sm"></div> Project</span>
                    <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-cyan-400 to-emerald-300 shadow-sm"></div> Study</span>
                    <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-rose-500 to-orange-400 shadow-sm"></div> Personal</span>
                  </div>
                </div>
              </div>

              <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2 border-b border-pink-100 dark:border-slate-800 transition-colors">
                {[
                  { day: 'Thứ 2', project: 20, study: 15, personal: 10 },
                  { day: 'Thứ 3', project: 25, study: 20, personal: 15 },
                  { day: 'Thứ 4', project: 15, study: 30, personal: 10 },
                  { day: 'Thứ 5', project: 35, study: 25, personal: 15 },
                  { day: 'Thứ 6', project: 40, study: 20, personal: 25 },
                  { day: 'Thứ 7', project: 15, study: 10, personal: 45 },
                  { day: 'CN', project: 10, study: 15, personal: 67 },
                ].map((data, idx) => {
                  const total = data.project + data.study + data.personal;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 bg-slate-800 dark:bg-white text-white dark:text-slate-800 text-[10px] font-bold py-1 px-2 rounded-lg pointer-events-none transition-all z-20 whitespace-nowrap shadow-xl">
                        Tổng: {total}%
                      </div>
                      <div className="w-full h-full flex flex-col justify-end bg-pink-50 dark:bg-slate-800/60 rounded-t-xl relative overflow-hidden transition-colors">
                        <div className="w-full bg-gradient-to-t from-rose-500 to-orange-400 transition-all duration-500 group-hover:brightness-110" style={{ height: `${data.personal}%` }} title={`Personal: ${data.personal}%`}></div>
                        <div className="w-full bg-gradient-to-t from-cyan-400 to-emerald-300 transition-all duration-500 group-hover:brightness-110" style={{ height: `${data.study}%` }} title={`Study: ${data.study}%`}></div>
                        <div className="w-full bg-gradient-to-t from-blue-600 to-purple-400 rounded-t-sm transition-all duration-500 group-hover:brightness-110" style={{ height: `${data.project}%` }} title={`Project: ${data.project}%`}></div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 transition-colors">
                        {data.day}
                      </span>
                    </div>
                )})}
              </div>
            </div>

            {/* Habit Heatmap & Project Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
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
              </div>

              <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between transition-colors">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 transition-colors">Phân bổ nguồn lực & Dự án</h3>
                  <div className="space-y-3">
                    <ProgressBarItem label="SakBih CEX Platform" percent={85} color="bg-blue-400 dark:bg-blue-500" />
                    <ProgressBarItem label="SmartRoute Optimizer" percent={45} color="bg-[#FE9EC7] dark:bg-indigo-500" />
                    <ProgressBarItem label="Academic Growth (GPA)" percent={92} color="bg-emerald-400 dark:bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Cột Phải: Today's Schedule */}
          <div className="flex flex-col h-full">
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm dark:shadow-xl transition-colors flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white transition-colors">Lịch trình & Tác vụ hôm nay</h3>
                <button 
                  onClick={() => setIsTasksModalOpen(true)}
                  className="text-xs font-bold text-pink-500 dark:text-blue-400 cursor-pointer hover:underline transition-colors bg-pink-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg"
                >
                  Chi tiết
                </button>
              </div>

              <div className="space-y-3 flex-1 flex flex-col">
                {top3Tasks.length > 0 ? (
                   top3Tasks.map(task => (
                      <TaskItem key={task.id} title={task.title} time={task.time} category={task.category} completed={task.completed} />
                   ))
                ) : (
                   <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 flex-1">
                     <Target size={32} className="mb-2 opacity-50" />
                     <p className="text-sm font-medium">Tuyệt vời! Bạn đã hoàn thành mọi việc.</p>
                   </div>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ========================================= */}
      {/* MODAL POPUP: CHI TIẾT TODAY SCHEDULE */}
      {/* ========================================= */}
      {isTasksModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col border border-pink-100 dark:border-slate-700 transition-colors">
            
            <div className="p-6 border-b border-pink-50 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-10">
              <h2 className="text-xl font-black text-slate-800 dark:text-white">Today's Schedule</h2>
              <button onClick={() => setIsTasksModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
               <div className="space-y-6">
                  {(['Work', 'Study', 'Grow'] as const).map(category => {
                     const moduleTasks = sortedTasks.filter(t => t.category === category);
                     if (moduleTasks.length === 0) return null;
                     
                     let bgHeader = "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400";
                     if(category === 'Study') bgHeader = "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400";
                     if(category === 'Grow') bgHeader = "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400";

                     return (
                        <div key={category}>
                           <div className="flex items-center gap-2 mb-3">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${bgHeader}`}>
                                 Module: {category === 'Grow' ? 'Personal Growth' : category}
                              </span>
                              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
                           </div>
                           <div className="space-y-2">
                              {moduleTasks.map(task => (
                                 <TaskItem key={task.id} title={task.title} time={task.time} category={task.category} completed={task.completed} />
                              ))}
                           </div>
                        </div>
                     )
                  })}
               </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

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
    <div className="flex items-center gap-3 p-3.5 bg-white dark:bg-slate-800/40 border border-pink-100 dark:border-slate-800 rounded-2xl transition-all shadow-sm dark:shadow-none">
      <div className="flex-1 overflow-hidden">
        <p className={`text-sm font-bold truncate transition-colors ${completed ? 'text-slate-400 dark:text-slate-500 line-through opacity-60' : 'text-slate-800 dark:text-slate-200'}`}>
           {title}
        </p>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium transition-colors">
           {time} • <strong className="text-pink-500 dark:text-blue-400 transition-colors">{category}</strong>
        </span>
      </div>
    </div>
  );
}