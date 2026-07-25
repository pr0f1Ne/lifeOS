import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, Clock, Calendar, CheckSquare, TrendingUp, 
  Award, Play, Pause, Plus, ChevronRight, X, AlertCircle,
  BarChart3, GraduationCap
} from 'lucide-react';

type Course = { id: string; name: string; code: string; credits: number; progress: number; grade: string; color: string; };
type Assignment = { id: string; title: string; courseId: string; deadline: string; priority: 'High'|'Medium'|'Low'; status: 'Pending'|'Completed'; };

function useStudyData() {
  const [studyHours, setStudyHours] = useState(18.5);
  const [courses, setCourses] = useState<Course[]>([
    { id: 'c-1', name: 'Information Technology', code: 'IT301', credits: 3, progress: 65, grade: 'A', color: 'bg-blue-500' },
    { id: 'c-2', name: 'International Business', code: 'IB204', credits: 3, progress: 40, grade: 'B+', color: 'bg-indigo-500' },
    { id: 'c-3', name: 'Macroeconomics', code: 'ECO102', credits: 4, progress: 85, grade: 'A', color: 'bg-emerald-500' },
  ]);
  const [assignments, setAssignments] = useState<Assignment[]>([
    { id: 'a-1', title: 'Data Analysis Report', courseId: 'c-1', deadline: 'Ngày mai', priority: 'High', status: 'Pending' },
    { id: 'a-2', title: 'Global Trade Essay', courseId: 'c-2', deadline: '3 ngày nữa', priority: 'Medium', status: 'Pending' },
    { id: 'a-3', title: 'Midterm Revision', courseId: 'c-3', deadline: 'Tuần sau', priority: 'High', status: 'Pending' },
  ]);

  const markAssignmentDone = (id: string) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, status: 'Completed' } : a));
    const assignment = assignments.find(a => a.id === id);
    if (assignment) {
      setCourses(prev => prev.map(c => c.id === assignment.courseId ? { ...c, progress: Math.min(c.progress + 5, 100) } : c));
    }
  };

  const addStudyHours = (hours: number) => setStudyHours(prev => prev + hours);

  const upcomingDeadlines = assignments.filter(a => a.status === 'Pending').sort((a, b) => a.priority === 'High' ? -1 : 1);
  const completedCount = assignments.filter(a => a.status === 'Completed').length;
  
  const insights = useMemo(() => {
    if (studyHours > 20) return "Bạn đã học rất chăm chỉ tuần này. Hãy nhớ dành thời gian nghỉ ngơi!";
    const pendingHigh = upcomingDeadlines.filter(a => a.priority === 'High').length;
    if (pendingHigh > 0) return `Bạn có ${pendingHigh} deadline quan trọng. Ưu tiên giải quyết môn ${courses.find(c => c.id === upcomingDeadlines[0].courseId)?.name} trước.`;
    return "Tiến độ học tập đang ổn định. GPA dự kiến duy trì ở mức 3.7+";
  }, [studyHours, upcomingDeadlines, courses]);

  return { studyHours, courses, upcomingDeadlines, completedCount, insights, markAssignmentDone, addStudyHours };
}

export default function StudyDashboard() {
  const { studyHours, courses, upcomingDeadlines, completedCount, insights, markAssignmentDone, addStudyHours } = useStudyData();
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive) interval = setInterval(() => setTimerSeconds(s => s + 1), 1000);
    else if (!isTimerActive && timerSeconds !== 0) clearInterval(interval);
    return () => clearInterval(interval);
  }, [isTimerActive, timerSeconds]);

  const handleFinishSession = () => {
    const hoursLogged = +(timerSeconds / 3600).toFixed(2);
    if (hoursLogged > 0) addStudyHours(hoursLogged);
    setIsTimerOpen(false); setIsTimerActive(false); setTimerSeconds(0);
  };

  return (
    <div 
      className="relative min-h-full rounded-2xl overflow-hidden bg-cover bg-center shadow-sm"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1513258496099-481620d4ce8d?q=80&w=2070&auto=format&fit=crop")' }}
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>

      <div className="relative z-10 p-6 flex flex-col h-full space-y-6 overflow-y-auto">
        
        {/* HEADER - Dải gradient Cam Nhạt */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-amber-100/90 to-orange-100/90 backdrop-blur-md p-5 rounded-2xl border border-white/50 shadow-lg">
          <div>
            <h2 className="text-2xl font-bold text-orange-950 flex items-center gap-2">
              <GraduationCap className="text-orange-600" /> Student Dashboard
            </h2>
            <p className="text-orange-800/80 text-sm mt-1 font-medium">Hệ thống tối ưu năng suất học tập thuật toán hóa (Data-driven).</p>
          </div>
          <button 
            onClick={() => setIsTimerOpen(true)}
            className="mt-4 md:mt-0 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-orange-500/40 transition-all flex items-center gap-2 border border-orange-400"
          >
            <Play size={18}/> Start Study Session
          </button>
        </div>

        {/* SUMMARY CARDS - Mỗi thẻ một màu Gradient rõ nét */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-100/90 to-cyan-100/90 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-lg flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center shadow-inner"><Award size={28} className="text-white" /></div>
            <div><p className="text-[11px] text-blue-900 font-bold uppercase tracking-wider">Current GPA</p><h3 className="text-3xl font-black text-blue-950">3.75 <span className="text-sm font-bold opacity-60">/ 4.0</span></h3></div>
          </div>
          <div className="bg-gradient-to-br from-emerald-100/90 to-teal-100/90 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-lg flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-emerald-500 flex items-center justify-center shadow-inner"><Clock size={28} className="text-white" /></div>
            <div><p className="text-[11px] text-emerald-900 font-bold uppercase tracking-wider">Study Hours</p><h3 className="text-3xl font-black text-emerald-950">{studyHours.toFixed(1)} <span className="text-sm font-bold opacity-60">hrs</span></h3></div>
          </div>
          <div className="bg-gradient-to-br from-red-100/90 to-rose-100/90 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-lg flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-red-500 flex items-center justify-center shadow-inner"><AlertCircle size={28} className="text-white" /></div>
            <div><p className="text-[11px] text-red-900 font-bold uppercase tracking-wider">Deadlines</p><h3 className="text-3xl font-black text-red-950">{upcomingDeadlines.length}</h3></div>
          </div>
          <div className="bg-gradient-to-br from-indigo-100/90 to-purple-100/90 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-lg flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-indigo-500 flex items-center justify-center shadow-inner"><CheckSquare size={28} className="text-white" /></div>
            <div><p className="text-[11px] text-indigo-900 font-bold uppercase tracking-wider">Completed</p><h3 className="text-3xl font-black text-indigo-950">{completedCount}</h3></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          <div className="col-span-1 space-y-6">
            {/* LỊCH TRÌNH - Gradient Xám Bạc Pastel */}
            <div className="bg-gradient-to-br from-slate-100/90 to-slate-200/90 backdrop-blur-md border border-white/60 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><Calendar size={18} className="text-blue-600"/> Today's Schedule</h3>
              </div>
              <div className="relative border-l-2 border-slate-400/30 ml-3 space-y-6 pb-2">
                <div className="relative pl-6">
                  <div className="absolute w-3.5 h-3.5 bg-blue-500 rounded-full -left-[8px] top-1 border-2 border-slate-100 shadow-sm"></div>
                  <p className="text-[11px] font-bold text-white bg-blue-500 px-2 py-0.5 rounded w-fit mb-1 shadow-sm">08:00 - 10:30</p>
                  <p className="text-sm font-bold text-slate-800">Information Technology</p>
                  <p className="text-xs text-slate-600 font-medium">Phòng 402 - Giảng đường A</p>
                </div>
                <div className="relative pl-6">
                  <div className="absolute w-3.5 h-3.5 bg-emerald-500 rounded-full -left-[8px] top-1 border-2 border-slate-100 shadow-sm"></div>
                  <p className="text-[11px] font-bold text-white bg-emerald-500 px-2 py-0.5 rounded w-fit mb-1 shadow-sm">14:00 - 16:30</p>
                  <p className="text-sm font-bold text-slate-800">Macroeconomics</p>
                </div>
              </div>
            </div>

            {/* UPCOMING DEADLINES - Gradient Cam Nhạt */}
            <div className="bg-gradient-to-br from-orange-50/90 to-amber-100/90 backdrop-blur-md border border-white/60 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-sm font-black text-orange-950 flex items-center gap-2"><CheckSquare size={18} className="text-orange-600"/> Upcoming Deadlines</h3>
              </div>
              <div className="space-y-3">
                {upcomingDeadlines.map(task => (
                  <div key={task.id} className="group bg-white/70 backdrop-blur-sm rounded-xl p-3.5 border border-white shadow-sm flex gap-3 hover:border-orange-400 hover:shadow-md transition-all">
                    <button onClick={() => markAssignmentDone(task.id)} className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors"><CheckSquare size={20} /></button>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-slate-800 group-hover:text-orange-700">{task.title}</h4>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-black px-2 py-0.5 bg-slate-800 text-white rounded">{courses.find(c=>c.id===task.courseId)?.code}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-600 border border-red-200">{task.deadline}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-1 lg:col-span-2 space-y-6">
            {/* COURSES & ANALYTICS - Gradient Xanh Dương Dịu */}
            <div className="bg-gradient-to-br from-blue-50/90 to-indigo-100/90 backdrop-blur-md border border-white/60 rounded-2xl p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black text-indigo-950">Current Courses</h3>
                <button className="flex items-center gap-1 text-sm text-indigo-700 font-bold bg-white/60 px-3 py-1.5 rounded-lg border border-white shadow-sm"><Plus size={16}/> Add Course</button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {courses.map(course => (
                  <div key={course.id} className="bg-white/60 backdrop-blur-sm border border-white/80 rounded-2xl p-5 shadow-md hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] font-bold px-2.5 py-1 bg-indigo-500 text-white rounded-md uppercase shadow-sm">{course.code}</span>
                        <h4 className="text-base font-black text-slate-800 mt-2">{course.name}</h4>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-indigo-100 shadow-sm">
                        <span className="text-sm font-black text-indigo-600">{course.grade}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span className="text-slate-600">Course Progress</span><span className="text-indigo-800">{course.progress}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-300/60 rounded-full overflow-hidden shadow-inner">
                        <div className={`h-full ${course.color} rounded-full transition-all`} style={{width: `${course.progress}%`}}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}