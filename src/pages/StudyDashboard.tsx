import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, Clock, Calendar, CheckCircle, BarChart3, 
  FileText, Play, Pause, Square, Plus, MoreVertical, 
  AlertTriangle, BrainCircuit, Target, BookOpen, ChevronRight,
  FolderOpen, Bookmark, X, Filter
} from 'lucide-react';

// ==========================================
// 1. TYPE DEFINITIONS (BACKEND-READY)
// ==========================================
type Course = { id: string; name: string; code: string; instructor: string; credits: number; semester: string; progress: number; grade: string; attendance: number; studyHours: number; color: string; status: 'Active' | 'Archived'; };
type Assignment = { id: string; title: string; courseId: string; priority: 'High' | 'Medium' | 'Low'; deadline: string; status: 'Not Started' | 'In Progress' | 'Completed' | 'Overdue'; prevStatus?: 'Not Started' | 'In Progress' | 'Overdue'; estimatedTime: string; };
type Exam = { id: string; title: string; courseId: string; date: string; type: 'Quiz' | 'Midterm' | 'Final' | 'Certification'; weight: number; prepProgress: number; };
type ScheduleItem = { id: string; title: string; time: string; type: 'Class' | 'Study' | 'Exam'; color: string; };
type Note = { id: string; title: string; courseId: string; date: string; tags: string[]; };

// ==========================================
// 2. MOCK DATA & STATE MANAGEMENT
// ==========================================
function useStudyData() {
  const [courses, setCourses] = useState<Course[]>([
    { id: 'c1', name: 'Macroeconomics', code: 'ECO102', instructor: 'Dr. Smith', credits: 3, semester: 'Fall 2026', progress: 65, grade: 'A', attendance: 95, studyHours: 12, color: 'bg-emerald-500', status: 'Active' },
    { id: 'c2', name: 'Digital Marketing', code: 'MKT301', instructor: 'Prof. Davis', credits: 4, semester: 'Fall 2026', progress: 40, grade: 'B+', attendance: 90, studyHours: 8, color: 'bg-blue-500', status: 'Active' },
    { id: 'c3', name: 'Data Statistics', code: 'STA201', instructor: 'Dr. Alan', credits: 3, semester: 'Fall 2026', progress: 80, grade: 'A-', attendance: 100, studyHours: 15, color: 'bg-purple-500', status: 'Active' },
  ]);

  const [assignments, setAssignments] = useState<Assignment[]>([
    { id: 'a1', title: 'Marketing Report', courseId: 'c2', priority: 'High', deadline: '2026-07-27', status: 'In Progress', estimatedTime: '4h' },
    { id: 'a2', title: 'Statistics Assignment 3', courseId: 'c3', priority: 'Medium', deadline: '2026-07-26', status: 'Not Started', estimatedTime: '2h' },
    { id: 'a3', title: 'Economics Presentation', courseId: 'c1', priority: 'High', deadline: '2026-08-02', status: 'Not Started', estimatedTime: '5h' },
  ]);

  const [notes, setNotes] = useState<Note[]>([]);

  const [exams] = useState<Exam[]>([
    { id: 'e1', title: 'Midterm Exam', courseId: 'c1', date: '2026-08-10', type: 'Midterm', weight: 30, prepProgress: 45 },
  ]);

  const [todaysSchedule] = useState<ScheduleItem[]>([
    { id: 's1', title: 'Economics Lecture', time: '08:00 AM', type: 'Class', color: 'bg-emerald-500' },
    { id: 's2', title: 'Marketing Workshop', time: '10:00 AM', type: 'Class', color: 'bg-blue-500' },
    { id: 's3', title: 'Self Study - Statistics', time: '14:00 PM', type: 'Study', color: 'bg-purple-500' },
    { id: 's4', title: 'IELTS Prep', time: '19:00 PM', type: 'Study', color: 'bg-orange-500' },
  ]);

  const [totalStudyHours, setTotalStudyHours] = useState(18);
  const [weeklyChartData, setWeeklyChartData] = useState([
    { d: 'M', v: 40 }, { d: 'T', v: 70 }, { d: 'W', v: 30 }, 
    { d: 'T', v: 90 }, { d: 'F', v: 50 }, { d: 'S', v: 80 }, { d: 'S', v: 20 }
  ]);

  const kpis = {
    gpa: { current: 3.62, max: 4.00 },
    coursesCount: courses.length,
    upcomingDeadlines: assignments.filter(a => a.status !== 'Completed').length,
    assignmentsRatio: { completed: assignments.filter(a => a.status === 'Completed').length, total: assignments.length + 20 },
    attendance: 94
  };

  return { 
    courses, setCourses, assignments, setAssignments, exams, notes, setNotes, todaysSchedule, 
    kpis, totalStudyHours, setTotalStudyHours, weeklyChartData, setWeeklyChartData 
  };
}

// ==========================================
// 3. MAIN DASHBOARD COMPONENT
// ==========================================
export default function StudyDashboard() {
  const data = useStudyData();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'assignments' | 'sessions' | 'notes'>('dashboard');
  
  // Timer & Session State
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(''); 

  // Modals State
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Assignment Edit/Delete State
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Assignment | null>(null);

  // Filter State cho Assignments
  const [taskFilter, setTaskFilter] = useState({ priority: 'All', status: 'All' });

  // Định nghĩa giá trị min date cho form (chỉ chọn từ hôm nay trở đi)
  const todayString = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let interval: any = null;
    if (isTimerActive) interval = setInterval(() => setTimerSeconds(s => s + 1), 1000);
    else if (!isTimerActive && timerSeconds !== 0) clearInterval(interval);
    return () => clearInterval(interval);
  }, [isTimerActive, timerSeconds]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartSession = () => {
    if (!selectedCourseId) {
      alert("Please select a course first!");
      return;
    }

    if (selectedTaskId) {
      data.setAssignments(prev => prev.map(task => {
        if (task.id === selectedTaskId && task.status !== 'Completed') {
          return { ...task, prevStatus: task.status, status: 'In Progress' };
        }
        return task;
      }));
    }

    setIsTimerActive(true);
  };

  const handleFinishSession = () => {
    if (!selectedCourseId) {
      alert("Vui lòng chọn môn học trước khi lưu session!");
      return;
    }
    if (timerSeconds === 0) {
      alert("Session chưa bắt đầu!");
      return;
    }

    const hoursEarned = Number((timerSeconds / 3600).toFixed(2));
    data.setCourses(prev => prev.map(course => 
      course.id === selectedCourseId ? { ...course, studyHours: course.studyHours + hoursEarned } : course
    ));
    data.setTotalStudyHours(prev => prev + hoursEarned);
    data.setWeeklyChartData(prev => {
      const newData = [...prev];
      newData[5].v = Math.min(100, newData[5].v + (hoursEarned * 10)); 
      return newData;
    });

    setIsTimerActive(false);
    setTimerSeconds(0);
    setSelectedCourseId('');
    setSelectedTaskId('');
    alert(`Đã lưu ${hoursEarned} giờ học thành công!`);
    setActiveTab('dashboard'); 
  };

  const handleToggleTaskCompleted = (taskId: string) => {
    data.setAssignments(prev => prev.map(item => {
      if (item.id === taskId) {
        if (item.status === 'Completed') {
          return { ...item, status: item.prevStatus || 'Not Started' };
        } else {
          return { ...item, prevStatus: item.status, status: 'Completed' };
        }
      }
      return item;
    }));
  };

  const filteredAssignments = useMemo(() => {
    return data.assignments.filter(a => {
      const matchPriority = taskFilter.priority === 'All' || a.priority === taskFilter.priority;
      const matchStatus = taskFilter.status === 'All' || a.status === taskFilter.status;
      return matchPriority && matchStatus;
    });
  }, [data.assignments, taskFilter]);

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-slate-950 text-white flex flex-col font-sans">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      
      <div className="relative z-10 flex flex-col h-full h-[calc(100vh-100px)] overflow-y-auto">
        
        {/* TOP NAVBAR */}
        <div className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 p-4 pb-0 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 flex items-center gap-2">
                <GraduationCap size={28} className="text-blue-400"/> Academic Hub
              </h1>
              <p className="text-slate-400 text-sm mt-1">Data-driven learning management system</p>
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {['dashboard', 'courses', 'assignments', 'sessions', 'notes'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-5 py-3 text-sm font-bold capitalize transition-all border-b-2 whitespace-nowrap ${activeTab === tab ? 'text-white border-blue-500' : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-white/5'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="p-6">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <SummaryCard title="Current GPA" value={`${data.kpis.gpa.current}`} sub="/ 4.00" icon={<Target className="text-blue-400"/>} trend="+0.12" />
                <SummaryCard title="Study Hours" value={`${data.totalStudyHours.toFixed(2)}h`} sub="This Week" icon={<Clock className="text-emerald-400"/>} trend="+18%" />
                <SummaryCard title="Active Courses" value={`${data.kpis.coursesCount}`} icon={<BookOpen className="text-purple-400"/>} />
                <SummaryCard title="Deadlines" value={`${data.kpis.upcomingDeadlines}`} icon={<AlertTriangle className="text-rose-400"/>} />
                {/* Đã chỉnh sửa: Chỉ hiển thị số lượng hoàn thành, không có " / tổng số" */}
                <SummaryCard title="Assignments" value={`${data.kpis.assignmentsRatio.completed}`} icon={<CheckCircle className="text-amber-400"/>} />
                <SummaryCard title="Attendance" value={`${data.kpis.attendance}%`} icon={<BarChart3 className="text-teal-400"/>} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold flex items-center gap-2"><Calendar size={20} className="text-blue-400"/> Today's Schedule</h3>
                  </div>
                  <div className="flex-1 relative pl-4 border-l-2 border-slate-800 space-y-6">
                    {data.todaysSchedule.length > 0 ? data.todaysSchedule.map((item) => (
                      <div key={item.id} className="relative">
                        <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full ${item.color} ring-4 ring-slate-900`}></div>
                        <p className="text-xs font-bold text-slate-400">{item.time}</p>
                        <h4 className="text-sm font-bold text-white mt-1">{item.title}</h4>
                        <span className="text-[10px] uppercase font-bold text-slate-500 mt-1 block">{item.type}</span>
                      </div>
                    )) : <EmptyState message="No schedule for today." icon={<Calendar size={32}/>} />}
                  </div>
                  <button onClick={() => setActiveTab('sessions')} className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                    <Play size={16} className="fill-current"/> Start Study Session
                  </button>
                </div>

                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 rounded-2xl p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-20"><BrainCircuit size={64}/></div>
                    <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-2 mb-4 uppercase tracking-wider">
                      <BrainCircuit size={16}/> Academic Insights
                    </h3>
                    <ul className="space-y-3 relative z-10">
                      <InsightItem text="Your study hours increased by 18% this week." />
                      <InsightItem text="You have spent most of your study time on Economics." />
                      <InsightItem text="Your GPA is improving compared to last semester." />
                    </ul>
                  </div>

                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold flex items-center gap-2">Upcoming</h3>
                      <button onClick={() => setActiveTab('assignments')} className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center">View all <ChevronRight size={14}/></button>
                    </div>
                    <div className="space-y-3">
                      {data.assignments.length > 0 ? data.assignments.slice(0, 3).map(a => (
                        <div key={a.id} className="p-3 bg-slate-800/50 rounded-xl flex items-center justify-between border border-slate-700/50 hover:border-slate-500 transition-colors">
                          <div>
                            <h4 className="text-sm font-bold text-white">{a.title}</h4>
                            <p className="text-xs text-slate-400 mt-1">{data.courses.find(c => c.id === a.courseId)?.name}</p>
                          </div>
                          <div className={`text-xs font-bold px-2 py-1 rounded-md ${
                            a.deadline === '2026-07-26' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {a.deadline === '2026-07-26' ? 'Due Tomorrow' : `Due ${a.deadline}`}
                          </div>
                        </div>
                      )) : <EmptyState message="No upcoming deadlines." />}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1 space-y-6 flex flex-col">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-300 mb-4 flex justify-between">Weekly Study Hours <span className="text-emerald-400">Total: {data.totalStudyHours.toFixed(2)}h</span></h3>
                    <div className="flex-1 flex items-end justify-between gap-2 mt-4 pb-2 border-b border-slate-800">
                      {data.weeklyChartData.map((day, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2 w-full group">
                          <div className="w-full bg-slate-800 rounded-t-md h-32 relative overflow-hidden flex items-end">
                            <div className={`w-full hover:brightness-110 transition-all ${idx === 5 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ height: `${day.v}%` }}></div>
                          </div>
                          <span className="text-xs font-bold text-slate-500">{day.d}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex-1 flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-slate-300 mb-4">GPA Progress</h3>
                    <div className="relative h-24 mt-4 border-l border-b border-slate-700">
                      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                        <polyline points="0,80 50,70 100,50 150,30 200,20" fill="none" stroke="#3b82f6" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                        <circle cx="0" cy="80" r="4" fill="#3b82f6"/>
                        <circle cx="50" cy="70" r="4" fill="#3b82f6"/>
                        <circle cx="100" cy="50" r="4" fill="#3b82f6"/>
                        <circle cx="150" cy="30" r="4" fill="#3b82f6"/>
                        <circle cx="200" cy="20" r="4" fill="#3b82f6"/>
                      </svg>
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mt-2">
                      <span>Sem 1</span><span>Sem 2</span><span>Sem 3</span><span>Sem 4</span><span>Current</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COURSE MANAGEMENT */}
          {activeTab === 'courses' && (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Current Courses</h2>
                <button onClick={() => setShowCourseModal(true)} className="bg-white text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-colors">
                  <Plus size={16}/> Create Course
                </button>
              </div>

              {data.courses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.courses.map(course => (
                    <div key={course.id} className="bg-slate-900/60 border border-slate-800 hover:border-slate-600 transition-all rounded-2xl overflow-hidden group">
                      <div className={`h-2 w-full ${course.color}`}></div>
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold px-2 py-1 bg-slate-800 text-slate-300 rounded-md">{course.code}</span>
                          <button className="text-slate-500 hover:text-white"><MoreVertical size={16}/></button>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{course.name}</h3>
                        <p className="text-sm text-slate-400 mb-4">{course.instructor}</p>
                        
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="bg-slate-800/50 p-3 rounded-xl">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Grade</p>
                            <p className="text-lg font-black text-emerald-400">{course.grade}</p>
                          </div>
                          <div className="bg-slate-800/50 p-3 rounded-xl border border-blue-500/20 relative overflow-hidden">
                            <div className={`absolute inset-0 opacity-10 ${course.color}`}></div>
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1 relative z-10">Study Hours</p>
                            <p className="text-lg font-black text-white relative z-10">{course.studyHours.toFixed(2)}h</p>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
                            <span>Course Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className={`h-2 rounded-full ${course.color}`} style={{ width: `${course.progress}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState message="Create your first course." icon={<BookOpen size={48}/>} actionLabel="Add Course" onAction={() => setShowCourseModal(true)} />
              )}
            </div>
          )}

          {/* TAB 3: ASSIGNMENTS & EXAMS */}
          {activeTab === 'assignments' && (
            <div className="animate-in slide-in-from-right-4 duration-300 relative">
               <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Assignment Manager</h2>
                <div className="flex gap-2">
                  <button onClick={() => setShowFilterModal(true)} className="bg-slate-800 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-700 flex items-center gap-2">
                    <Filter size={16}/> Filter {(taskFilter.priority !== 'All' || taskFilter.status !== 'All') && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                  </button>
                  <button onClick={() => setShowTaskModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-500 transition-colors">
                    <Plus size={16}/> New Task
                  </button>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-visible">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-4 font-bold">Title</th>
                      <th className="p-4 font-bold">Course</th>
                      <th className="p-4 font-bold">Deadline</th>
                      <th className="p-4 font-bold">Priority</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right"></th> {/* Cột mở rộng cho thao tác */}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filteredAssignments.length > 0 ? filteredAssignments.map(a => (
                      <tr key={a.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-white flex items-center gap-3">
                          <button 
                            onClick={() => handleToggleTaskCompleted(a.id)} 
                            className="text-slate-500 hover:text-emerald-400 transition-colors"
                          >
                            {a.status === 'Completed' ? (
                              <CheckCircle size={18} className="text-emerald-400 fill-emerald-500/20" />
                            ) : (
                              <Square size={18}/>
                            )}
                          </button>
                          <span className={a.status === 'Completed' ? 'line-through text-slate-500' : ''}>{a.title}</span>
                        </td>
                        <td className="p-4 text-slate-400 font-medium">{data.courses.find(c => c.id === a.courseId)?.code}</td>
                        <td className="p-4 font-medium text-slate-300">{a.deadline}</td>
                        <td className="p-4">
                          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${
                            a.priority === 'High' ? 'bg-rose-500/10 text-rose-400' : 
                            a.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 
                            'bg-emerald-500/10 text-emerald-400'
                          }`}>{a.priority}</span>
                        </td>
                        <td className="p-4">
                           <span className={`text-xs font-bold px-2 py-1 rounded-full border ${
                            a.status === 'Completed' ? 'border-emerald-500 text-emerald-400' : 
                            a.status === 'In Progress' ? 'border-blue-500 text-blue-400' : 'border-slate-600 text-slate-400'
                           }`}>{a.status}</span>
                        </td>
                        <td className="p-4 relative text-right">
                          <button 
                            onClick={() => setActiveDropdown(activeDropdown === a.id ? null : a.id)} 
                            className="text-slate-500 hover:text-white p-1 rounded-md transition-colors"
                          >
                            <MoreVertical size={16}/>
                          </button>
                          
                          {/* Dropdown Menu (Edit & Delete) */}
                          {activeDropdown === a.id && (
                            <div className="absolute right-8 top-4 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 flex flex-col overflow-hidden w-28 text-left animate-in fade-in zoom-in-95">
                              <button 
                                onClick={() => { setEditingTask(a); setActiveDropdown(null); }} 
                                className="px-4 py-2 text-sm text-white hover:bg-slate-700 text-left font-medium"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => { data.setAssignments(prev => prev.filter(t => t.id !== a.id)); setActiveDropdown(null); }} 
                                className="px-4 py-2 text-sm text-rose-400 hover:bg-slate-700 text-left font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )) : <tr><td colSpan={6} className="p-8"><EmptyState message="No assignments found matching criteria." onAction={() => setShowTaskModal(true)} actionLabel="Add Task"/></td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="flex flex-col items-center justify-center h-[60vh] animate-in zoom-in-95">
              <div className="bg-slate-900/80 border border-slate-700 p-10 rounded-3xl text-center max-w-md w-full shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                <h2 className="text-2xl font-black mb-2">Focus Mode</h2>
                <p className="text-slate-400 text-sm mb-6">Select a course and start your study session.</p>
                
                {/* SELECT COURSE */}
                <div className="mb-4 text-left">
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Select Course to Log Time</label>
                  <select 
                    value={selectedCourseId}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setSelectedTaskId(''); 
                    }}
                    disabled={isTimerActive}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none disabled:opacity-50"
                  >
                    <option value="" disabled>-- Choose a Course --</option>
                    {data.courses.map(c => (
                      <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                    ))}
                  </select>
                </div>

                {/* SELECT TASK (OPTIONAL) */}
                {selectedCourseId && (
                  <div className="mb-8 text-left animate-in fade-in">
                    <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Select Task (Optional)</label>
                    <select
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      disabled={isTimerActive}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none disabled:opacity-50"
                    >
                      <option value="">-- No Specific Task / General Study --</option>
                      {data.assignments
                        .filter(a => a.courseId === selectedCourseId && a.status !== 'Completed')
                        .map(a => (
                          <option key={a.id} value={a.id}>{a.title} ({a.status})</option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="text-7xl font-mono font-black tracking-tight text-white mb-10 drop-shadow-lg">
                  {formatTime(timerSeconds)}
                </div>

                <div className="flex justify-center gap-4">
                  {!isTimerActive ? (
                    <button 
                      onClick={handleStartSession} 
                      className="px-8 py-4 bg-white text-black hover:bg-slate-200 rounded-full font-bold text-lg flex items-center gap-2 transition-all shadow-xl shadow-white/10"
                    >
                      <Play size={20} className="fill-current"/> Start Learning
                    </button>
                  ) : (
                    <>
                      <button onClick={() => setIsTimerActive(false)} className="px-8 py-4 bg-amber-500 text-black hover:bg-amber-400 rounded-full font-bold text-lg flex items-center gap-2 transition-all">
                        <Pause size={20} className="fill-current"/> Pause
                      </button>
                      <button onClick={handleFinishSession} className="px-8 py-4 bg-emerald-500 text-white hover:bg-emerald-600 rounded-full font-bold text-lg flex items-center gap-2 transition-all">
                        <Square size={20} className="fill-current"/> Finish
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: NOTES */}
          {activeTab === 'notes' && (
            <div className="animate-in fade-in duration-300">
               <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">My Notes</h2>
                <button onClick={() => setShowNoteModal(true)} className="bg-white text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-200 transition-colors">
                  <Plus size={16}/> Create Note
                </button>
              </div>

              {data.notes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {data.notes.map(note => (
                    <div key={note.id} className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl hover:border-slate-600 transition-colors">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                        <Bookmark size={14}/> {data.courses.find(c => c.id === note.courseId)?.code}
                      </div>
                      <h3 className="font-bold text-white text-lg mb-2">{note.title}</h3>
                      <p className="text-xs text-slate-400 mb-4">{note.date}</p>
                      <div className="flex flex-wrap gap-1">
                        {note.tags.map(t => <span key={t} className="text-[10px] font-bold px-2 py-1 bg-slate-800 text-slate-300 rounded-md">#{t}</span>)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState message="Keep learning to unlock academic insights." icon={<FolderOpen size={48}/>} actionLabel="Create Note" onAction={() => setShowNoteModal(true)} />
              )}
            </div>
          )}

        </div>
      </div>

      {/* ================================================= */}
      {/* MODALS / POPUPS */}
      {/* ================================================= */}
      
      {/* CREATE COURSE MODAL */}
      {showCourseModal && (
        <ModalWrapper title="Create New Course" onClose={() => setShowCourseModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const newCourse: Course = {
              id: `c${Date.now()}`,
              name: e.target.name.value,
              code: e.target.code.value,
              instructor: e.target.instructor.value,
              credits: parseInt(e.target.credits.value),
              semester: 'Fall 2026',
              progress: 0, grade: 'N/A', attendance: 100, studyHours: 0,
              color: ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-rose-500', 'bg-amber-500'][Math.floor(Math.random()*5)],
              status: 'Active'
            };
            data.setCourses(prev => [...prev, newCourse]);
            setShowCourseModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Course Name</label><input required name="name" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" placeholder="e.g. Data Structures"/></div>
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Course Code</label><input required name="code" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" placeholder="e.g. CS201"/></div>
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Instructor</label><input required name="instructor" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" placeholder="e.g. Dr. Jane"/></div>
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Credits</label><input required name="credits" type="number" min="1" max="5" defaultValue="3" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none"/></div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl transition-colors mt-4">Save Course</button>
          </form>
        </ModalWrapper>
      )}

      {/* CREATE TASK MODAL */}
      {showTaskModal && (
        <ModalWrapper title="Create New Task" onClose={() => setShowTaskModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const deadlineVal = e.target.deadline.value;
            
            const now = new Date();
            const dlDate = new Date(deadlineVal);
            const diffTime = dlDate.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let calculatedPriority: 'High' | 'Medium' | 'Low' = 'Low';
            if (diffDays <= 7) calculatedPriority = 'High';
            else if (diffDays <= 14) calculatedPriority = 'Medium';
            else calculatedPriority = 'Low';

            const newTask: Assignment = {
              id: `a${Date.now()}`,
              title: e.target.title.value,
              courseId: e.target.courseId.value,
              priority: calculatedPriority,
              deadline: deadlineVal,
              status: 'Not Started',
              estimatedTime: '2h'
            };
            data.setAssignments(prev => [...prev, newTask]);
            setShowTaskModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Task Title</label><input required name="title" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" /></div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Course</label>
              <select required name="courseId" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none">
                {data.courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            {/* Đã thêm min={todayString} để chặn ngày trong quá khứ */}
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Deadline</label><input required name="deadline" type="date" min={todayString} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" /></div>
            
            <p className="text-[11px] text-slate-500 italic">
              * Priority will be set automatically based on deadline (&le;7 days: High, 8-14 days: Medium, &gt;14 days: Low).
            </p>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl transition-colors mt-4">Save Task</button>
          </form>
        </ModalWrapper>
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <ModalWrapper title="Edit Task" onClose={() => setEditingTask(null)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const deadlineVal = e.target.deadline.value;
            
            const now = new Date();
            const dlDate = new Date(deadlineVal);
            const diffTime = dlDate.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let calculatedPriority: 'High' | 'Medium' | 'Low' = 'Low';
            if (diffDays <= 7) calculatedPriority = 'High';
            else if (diffDays <= 14) calculatedPriority = 'Medium';
            else calculatedPriority = 'Low';

            data.setAssignments(prev => prev.map(t => t.id === editingTask.id ? {
              ...t,
              title: e.target.title.value,
              courseId: e.target.courseId.value,
              deadline: deadlineVal,
              priority: calculatedPriority
            } : t));
            setEditingTask(null);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Task Title</label><input required name="title" defaultValue={editingTask.title} type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" /></div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Course</label>
              <select required name="courseId" defaultValue={editingTask.courseId} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none">
                {data.courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            {/* Giữ nguyên Validate bằng min={todayString} */}
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Deadline</label><input required name="deadline" defaultValue={editingTask.deadline} type="date" min={todayString} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" /></div>
            
            <p className="text-[11px] text-slate-500 italic">
              * Priority will be updated automatically based on new deadline.
            </p>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl transition-colors mt-4">Update Task</button>
          </form>
        </ModalWrapper>
      )}

      {/* FILTER TASKS MODAL */}
      {showFilterModal && (
        <ModalWrapper title="Filter Assignments" onClose={() => setShowFilterModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Status</label>
              <select value={taskFilter.status} onChange={(e) => setTaskFilter(p => ({...p, status: e.target.value}))} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none">
                <option value="All">All Statuses</option>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Priority</label>
              <select value={taskFilter.priority} onChange={(e) => setTaskFilter(p => ({...p, priority: e.target.value}))} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none">
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <button onClick={() => {setTaskFilter({status: 'All', priority: 'All'}); setShowFilterModal(false)}} className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 rounded-xl transition-colors mt-4">Clear Filters</button>
            <button onClick={() => setShowFilterModal(false)} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl transition-colors mt-2">Apply</button>
          </div>
        </ModalWrapper>
      )}

      {/* CREATE NOTE MODAL */}
      {showNoteModal && (
        <ModalWrapper title="Create Note" onClose={() => setShowNoteModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const newNote: Note = {
              id: `n${Date.now()}`,
              title: e.target.title.value,
              courseId: e.target.courseId.value,
              date: new Date().toISOString().split('T')[0],
              tags: e.target.tags.value.split(',').map((t: string) => t.trim()).filter((t:string) => t.length > 0)
            };
            data.setNotes(prev => [...prev, newNote]);
            setShowNoteModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Note Title</label><input required name="title" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" placeholder="e.g. Chapter 1 Summary"/></div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Related Course</label>
              <select required name="courseId" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none">
                {data.courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
            <div><label className="text-xs font-bold text-slate-400 block mb-1">Tags (comma separated)</label><input name="tags" type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm focus:border-blue-500 outline-none" placeholder="e.g. important, review, exam"/></div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl transition-colors mt-4">Save Note</button>
          </form>
        </ModalWrapper>
      )}

    </div>
  );
}

// ==========================================
// 4. HELPER COMPONENTS
// ==========================================
function ModalWrapper({ children, title, onClose }: { children: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95">
        <div className="flex justify-between items-center p-4 border-b border-slate-800">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 bg-slate-800 rounded-lg"><X size={16}/></button>
        </div>
        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, sub, icon, trend }: any) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:bg-slate-800/60 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-slate-400 tracking-wide">{title}</span>
        <div className="p-1.5 bg-slate-800/80 rounded-lg">{icon}</div>
      </div>
      <div className="flex items-end gap-2 mt-2">
        <h3 className="text-2xl font-black leading-none">{value}</h3>
        {sub && <span className="text-sm font-medium text-slate-500 mb-0.5">{sub}</span>}
      </div>
      {trend && <div className="mt-2 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 w-fit px-2 py-0.5 rounded">{trend} vs last week</div>}
    </div>
  );
}

function InsightItem({ text }: { text: string }) {
  return (
    <li className="flex gap-3 text-sm font-medium text-slate-300 items-start">
      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 shadow-[0_0_8px_rgba(129,140,248,0.8)]"></div>
      <p>{text}</p>
    </li>
  );
}

function EmptyState({ message, icon, actionLabel, onAction }: { message: string, icon?: React.ReactNode, actionLabel?: string, onAction?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
      <div className="text-slate-600 mb-4">
        {icon || <FolderOpen size={48} strokeWidth={1} />}
      </div>
      <p className="text-slate-400 font-medium mb-4">{message}</p>
      {actionLabel && (
        <button onClick={onAction} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors">
          {actionLabel}
        </button>
      )}
    </div>
  );
}