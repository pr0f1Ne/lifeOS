import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, Clock, Calendar, CheckCircle, BarChart3, 
  FileText, Play, Pause, Square, Plus, MoreVertical, 
  AlertTriangle, BrainCircuit, Target, BookOpen, ChevronRight,
  FolderOpen, Bookmark, X, Filter
} from 'lucide-react';

// ==========================================
// 1. TYPE DEFINITIONS & HELPERS
// ==========================================
type Course = { id: string; name: string; code: string; instructor: string; credits: number; semester: string; progress: number; grade: string; attendance: number; studyHours: number; color: string; status: 'Active' | 'Archived'; };
type Assignment = { id: string; title: string; courseId: string; priority: 'High' | 'Medium' | 'Low'; deadline: string; status: 'Not Started' | 'In Progress' | 'Completed' | 'Overdue'; prevStatus?: 'Not Started' | 'In Progress' | 'Overdue'; estimatedTime: string; };
type Exam = { id: string; title: string; courseId: string; date: string; type: 'Quiz' | 'Midterm' | 'Final' | 'Certification'; weight: number; prepProgress: number; };
type ScheduleItem = { id: string; title: string; time: string; type: 'Class' | 'Study' | 'Exam'; color: string; };
type Note = { id: string; title: string; courseId: string; date: string; tags: string[]; };

const calculateGPA = (coursesList: Course[]) => {
  const gradeScale: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0
  };
  let totalCredits = 0;
  let totalPoints = 0;
  
  coursesList.forEach(c => {
    if (c.grade && c.grade !== 'N/A' && gradeScale[c.grade] !== undefined) {
      totalCredits += c.credits;
      totalPoints += c.credits * gradeScale[c.grade];
    }
  });
  
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
};

// ==========================================
// 2. MOCK DATA & STATE MANAGEMENT
// ==========================================
function useStudyData() {
  const [courses, setCourses] = useState<Course[]>([
    { id: 'c1', name: 'Macroeconomics', code: 'ECO102', instructor: 'Dr. Smith', credits: 3, semester: 'Fall 2026', progress: 65, grade: 'A', attendance: 95, studyHours: 12, color: 'bg-emerald-500', status: 'Active' },
    { id: 'c2', name: 'Digital Marketing', code: 'MKT301', instructor: 'Prof. Davis', credits: 4, semester: 'Fall 2026', progress: 40, grade: 'B+', attendance: 90, studyHours: 8, color: 'bg-blue-500', status: 'Active' },
    { id: 'c3', name: 'Data Statistics', code: 'STA201', instructor: 'Dr. Alan', credits: 3, semester: 'Fall 2026', progress: 80, grade: 'A-', attendance: 100, studyHours: 15, color: 'bg-purple-500', status: 'Active' },
    { id: 'c4', name: 'Microeconomics', code: 'ECO101', instructor: 'Dr. Smith', credits: 3, semester: 'Spring 2026', progress: 100, grade: 'A', attendance: 92, studyHours: 42, color: 'bg-emerald-500', status: 'Archived' },
    { id: 'c5', name: 'Principles of Marketing', code: 'MKT201', instructor: 'Prof. Lee', credits: 3, semester: 'Spring 2026', progress: 100, grade: 'B', attendance: 85, studyHours: 30, color: 'bg-blue-500', status: 'Archived' },
    { id: 'c6', name: 'Academic Writing', code: 'ENG102', instructor: 'Dr. White', credits: 2, semester: 'Spring 2026', progress: 100, grade: 'A-', attendance: 98, studyHours: 25, color: 'bg-rose-500', status: 'Archived' },
    { id: 'c7', name: 'Calculus I', code: 'MAT101', instructor: 'Dr. Brown', credits: 4, semester: 'Fall 2025', progress: 100, grade: 'C+', attendance: 95, studyHours: 50, color: 'bg-amber-500', status: 'Archived' },
    { id: 'c8', name: 'Intro to Programming', code: 'CS101', instructor: 'Prof. Black', credits: 3, semester: 'Fall 2025', progress: 100, grade: 'A', attendance: 100, studyHours: 60, color: 'bg-indigo-500', status: 'Archived' },
    { id: 'c9', name: 'Business Ethics', code: 'BUS101', instructor: 'Dr. Clark', credits: 2, semester: 'Fall 2025', progress: 100, grade: 'B+', attendance: 88, studyHours: 20, color: 'bg-teal-500', status: 'Archived' },
    { id: 'c10', name: 'General Psychology', code: 'PSY101', instructor: 'Dr. Miller', credits: 3, semester: 'Spring 2025', progress: 100, grade: 'A', attendance: 96, studyHours: 35, color: 'bg-pink-500', status: 'Archived' },
    { id: 'c11', name: 'World History', code: 'HIS101', instructor: 'Prof. Adams', credits: 3, semester: 'Spring 2025', progress: 100, grade: 'B-', attendance: 80, studyHours: 28, color: 'bg-orange-500', status: 'Archived' },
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
  ]);

  const [totalStudyHours, setTotalStudyHours] = useState(18);
  const [weeklyChartData, setWeeklyChartData] = useState([
    { d: 'M', v: 40 }, { d: 'T', v: 70 }, { d: 'W', v: 30 }, 
    { d: 'T', v: 90 }, { d: 'F', v: 50 }, { d: 'S', v: 80 }, { d: 'S', v: 20 }
  ]);

  const cumulativeGPA = useMemo(() => calculateGPA(courses), [courses]);

  const kpis = {
    gpa: { current: cumulativeGPA, max: 4.00 },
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
  
  // Semester State
  const [currentSemester, setCurrentSemester] = useState('Fall 2026');

  // Lấy danh sách các kỳ học đã có
  const semestersList = useMemo(() => {
    const sems = new Set<string>();
    data.courses.forEach(c => {
        if (c.semester) sems.add(c.semester);
    });
    const allSems = Array.from(sems);
    return [currentSemester, ...allSems.filter(s => s !== currentSemester && s !== "")];
  }, [data.courses, currentSemester]);

  const currentSemesterCourses = useMemo(() => {
    return data.courses.filter(c => c.semester === currentSemester);
  }, [data.courses, currentSemester]);

  // Timer & Session State
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedTaskId, setSelectedTaskId] = useState<string>(''); 

  // Modals & Dropdowns State
  const [showSemesterModal, setShowSemesterModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Assignment | null>(null);
  const [activeCourseDropdown, setActiveCourseDropdown] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [taskFilter, setTaskFilter] = useState({ priority: 'All', status: 'All' });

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
    if (!selectedCourseId) return alert("Please select a course first!");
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
    if (!selectedCourseId) return alert("Vui lòng chọn môn học trước khi lưu session!");
    if (timerSeconds === 0) return alert("Session chưa bắt đầu!");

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
        if (item.status === 'Completed') return { ...item, status: item.prevStatus || 'Not Started' };
        else return { ...item, prevStatus: item.status, status: 'Completed' };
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
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>
      
      <div className="relative z-10 flex flex-col h-full h-[calc(100vh-100px)] overflow-y-auto">
        
        {/* TOP NAVBAR */}
        <div className="sticky top-0 z-20 bg-white/70 dark:bg-slate-950/80 backdrop-blur-xl border-b border-[#FE9EC7]/60 dark:border-slate-800 p-4 pb-0 flex flex-col gap-4 transition-colors duration-500">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-400 dark:from-blue-400 dark:to-emerald-400 flex items-center gap-2 transition-all">
                <GraduationCap size={28} className="text-pink-500 dark:text-blue-400 transition-colors"/> Academic Hub
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 transition-colors">Data-driven learning management system</p>
            </div>
          </div>

          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {['dashboard', 'courses', 'assignments', 'sessions', 'notes'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-5 py-3 text-sm font-bold capitalize transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab 
                    ? 'text-pink-600 dark:text-white border-pink-500 dark:border-blue-500' 
                    : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-pink-600 dark:hover:text-slate-200 hover:bg-[#FE9EC7]/20 dark:hover:bg-white/5'
                }`}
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
                <SummaryCard title="Cumulative GPA" value={`${data.kpis.gpa.current}`} sub="/ 4.00" icon={<Target className="text-pink-500 dark:text-blue-400"/>} trend="+0.12" />
                <SummaryCard title="Study Hours" value={`${data.totalStudyHours.toFixed(2)}h`} sub="This Week" icon={<Clock className="text-emerald-500 dark:text-emerald-400"/>} trend="+18%" />
                <SummaryCard title="Active Courses" value={`${currentSemesterCourses.length}`} icon={<BookOpen className="text-purple-500 dark:text-purple-400"/>} />
                <SummaryCard title="Deadlines" value={`${data.kpis.upcomingDeadlines}`} icon={<AlertTriangle className="text-rose-500 dark:text-rose-400"/>} />
                <SummaryCard title="Assignments" value={`${data.kpis.assignmentsRatio.completed}`} icon={<CheckCircle className="text-amber-500 dark:text-amber-400"/>} />
                <SummaryCard title="Attendance" value={`${data.kpis.attendance}%`} icon={<BarChart3 className="text-teal-500 dark:text-teal-400"/>} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors rounded-2xl p-5 flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors"><Calendar size={20} className="text-pink-500 dark:text-blue-400"/> Today's Schedule</h3>
                  </div>
                  <div className="flex-1 relative pl-4 border-l-2 border-pink-200 dark:border-slate-800 space-y-6 transition-colors">
                    {data.todaysSchedule.length > 0 ? data.todaysSchedule.map((item) => (
                      <div key={item.id} className="relative">
                        <div className={`absolute -left-[21px] top-1 w-3 h-3 rounded-full ${item.color} ring-4 ring-white dark:ring-slate-900 transition-colors`}></div>
                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{item.time}</p>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white mt-1 transition-colors">{item.title}</h4>
                        <span className="text-[10px] uppercase font-bold text-slate-500 mt-1 block">{item.type}</span>
                      </div>
                    )) : <EmptyState message="No schedule for today." icon={<Calendar size={32}/>} />}
                  </div>
                  <button onClick={() => setActiveTab('sessions')} className="w-full mt-6 bg-gradient-to-r from-[#FE9EC7] to-pink-400 dark:from-blue-600 dark:to-indigo-600 hover:brightness-105 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md">
                    <Play size={16} className="fill-current"/> Start Study Session
                  </button>
                </div>

                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-gradient-to-br from-pink-100 to-rose-100 dark:from-indigo-900/40 dark:to-purple-900/40 border border-pink-200 dark:border-indigo-500/30 rounded-2xl p-5 relative overflow-hidden transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-20"><BrainCircuit size={64} className="text-pink-600 dark:text-white"/></div>
                    <h3 className="text-sm font-bold text-pink-700 dark:text-indigo-300 flex items-center gap-2 mb-4 uppercase tracking-wider transition-colors">
                      <BrainCircuit size={16}/> Academic Insights
                    </h3>
                    <ul className="space-y-3 relative z-10">
                      <InsightItem text="Your study hours increased by 18% this week." />
                      <InsightItem text="You have spent most of your study time on Economics." />
                      <InsightItem text="Your current GPA is showing a positive upward trend." />
                    </ul>
                  </div>

                  <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">Upcoming Tasks</h3>
                      <button onClick={() => setActiveTab('assignments')} className="text-xs text-pink-500 dark:text-blue-400 hover:text-pink-600 dark:hover:text-blue-300 font-bold flex items-center transition-colors">View all <ChevronRight size={14}/></button>
                    </div>
                    <div className="space-y-3">
                      {data.assignments.length > 0 ? data.assignments.slice(0, 3).map(a => (
                        <div key={a.id} className="p-3 bg-pink-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between border border-pink-100 dark:border-slate-700/50 hover:border-pink-300 dark:hover:border-slate-500 transition-colors">
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-white transition-colors">{a.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors">{data.courses.find(c => c.id === a.courseId)?.name}</p>
                          </div>
                          <div className={`text-xs font-bold px-2 py-1 rounded-md ${
                            a.deadline === '2026-07-26' ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}>
                            {a.deadline === '2026-07-26' ? 'Due Tomorrow' : `Due ${a.deadline}`}
                          </div>
                        </div>
                      )) : <EmptyState message="No upcoming deadlines." />}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1 space-y-6 flex flex-col">
                  <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors rounded-2xl p-5 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-4 flex justify-between transition-colors">Weekly Study Hours <span className="text-emerald-500 dark:text-emerald-400">Total: {data.totalStudyHours.toFixed(2)}h</span></h3>
                    <div className="flex-1 flex items-end justify-between gap-2 mt-4 pb-2 border-b border-pink-200 dark:border-slate-800 transition-colors">
                      {data.weeklyChartData.map((day, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2 w-full group">
                          <div className="w-full bg-pink-100 dark:bg-slate-800 rounded-t-md h-32 relative overflow-hidden flex items-end transition-colors">
                            <div className={`w-full hover:brightness-110 transition-all ${idx === 5 ? 'bg-emerald-400 dark:bg-emerald-500' : 'bg-pink-400 dark:bg-blue-500'}`} style={{ height: `${day.v}%` }}></div>
                          </div>
                          <span className="text-xs font-bold text-slate-500">{day.d}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 shadow-sm dark:shadow-none transition-colors rounded-2xl p-5 flex-1 flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-4 transition-colors">GPA Progress</h3>
                    <div className="relative h-24 mt-4 border-l border-b border-pink-200 dark:border-slate-700 transition-colors">
                      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                        <polyline points="0,80 50,70 100,50 150,30 200,20" fill="none" stroke="#f472b6" strokeWidth="3" vectorEffect="non-scaling-stroke" className="dark:stroke-[#3b82f6] transition-colors" />
                        <circle cx="0" cy="80" r="4" fill="#f472b6" className="dark:fill-[#3b82f6] transition-colors"/>
                        <circle cx="50" cy="70" r="4" fill="#f472b6" className="dark:fill-[#3b82f6] transition-colors"/>
                        <circle cx="100" cy="50" r="4" fill="#f472b6" className="dark:fill-[#3b82f6] transition-colors"/>
                        <circle cx="150" cy="30" r="4" fill="#f472b6" className="dark:fill-[#3b82f6] transition-colors"/>
                        <circle cx="200" cy="20" r="4" fill="#f472b6" className="dark:fill-[#3b82f6] transition-colors"/>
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
              <div className="flex justify-end items-center mb-8 border-b border-pink-200 dark:border-slate-800 pb-4 transition-colors">
                <div className="flex gap-2">
                  <button onClick={() => setShowSemesterModal(true)} className="bg-[#FE9EC7] dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-2 rounded-xl font-bold text-sm hover:brightness-95 dark:hover:bg-slate-700 transition-all md:flex items-center gap-2 shadow-sm">
                    <Calendar size={16}/> New Semester
                  </button>
                  <button onClick={() => setShowCourseModal(true)} className="bg-white dark:bg-white text-slate-800 dark:text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-100 transition-colors shadow-sm border border-[#FE9EC7]/50 dark:border-transparent">
                    <Plus size={16}/> Add Course
                  </button>
                </div>
              </div>

              {semestersList.map(sem => {
                const semCourses = data.courses.filter(c => c.semester === sem);
                if (semCourses.length === 0) return null;
                
                const semGPA = calculateGPA(semCourses);
                const isCurrent = sem === currentSemester;

                return (
                  <div key={sem} className={`mb-12 ${!isCurrent ? 'pt-8 border-t border-[#FE9EC7]/50 dark:border-slate-800/50 transition-colors' : ''}`}>
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
                      <div>
                        <h2 className={`text-2xl font-black flex items-center gap-2 transition-colors ${isCurrent ? 'text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                          {isCurrent ? <span className="w-3 h-3 bg-pink-500 dark:bg-blue-500 rounded-full animate-pulse"></span> : <span className="w-3 h-3 bg-slate-300 dark:bg-slate-600 rounded-full"></span>}
                          {isCurrent ? "Current Semester: " : "Past Semester: "} 
                          <span className={isCurrent ? "text-pink-500 dark:text-blue-400" : "text-slate-400 dark:text-slate-300"}>{sem}</span>
                        </h2>
                        {!isCurrent && <p className="text-sm text-slate-500 mt-1 ml-5">Archived courses - Read only</p>}
                      </div>
                      
                      <div className={`px-4 py-2 rounded-xl border transition-colors ${isCurrent ? 'bg-pink-50/50 dark:bg-slate-800/80 border-pink-200 dark:border-slate-700' : 'bg-white/50 dark:bg-slate-900/50 border-pink-100 dark:border-slate-800'}`}>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mr-2">Semester GPA:</span>
                        <span className={`text-lg font-black ${isCurrent ? 'text-pink-500 dark:text-blue-400' : 'text-emerald-500'}`}>{semGPA}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {semCourses.map(course => (
                        <div key={course.id} className={`bg-white dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-700 shadow-sm dark:shadow-none transition-all rounded-2xl overflow-hidden group ${isCurrent ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                          <div className={`h-2 w-full ${course.color} ${!isCurrent ? 'grayscale' : ''}`}></div>
                          
                          <div className="p-5">
                            <div className="flex justify-between items-start mb-2 relative">
                              <span className="text-xs font-bold px-2 py-1 bg-pink-100 dark:bg-slate-800 text-pink-700 dark:text-slate-300 rounded-md transition-colors">{course.code}</span>
                              
                              <button 
                                onClick={() => setActiveCourseDropdown(activeCourseDropdown === course.id ? null : course.id)} 
                                className="text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white p-1 rounded-md transition-colors"
                              >
                                <MoreVertical size={16}/>
                              </button>
                              
                              {activeCourseDropdown === course.id && (
                                <div className="absolute right-0 top-8 bg-white dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-lg shadow-xl z-50 flex flex-col overflow-hidden w-28 text-left animate-in fade-in zoom-in-95 transition-colors">
                                  <button onClick={() => { setEditingCourse(course); setActiveCourseDropdown(null); }} className="px-4 py-2 text-sm text-slate-700 dark:text-white hover:bg-pink-50 dark:hover:bg-slate-700 text-left font-medium transition-colors">Edit</button>
                                  <button onClick={() => { data.setCourses(prev => prev.filter(c => c.id !== course.id)); setActiveCourseDropdown(null); }} className="px-4 py-2 text-sm text-rose-500 dark:text-rose-400 hover:bg-pink-50 dark:hover:bg-slate-700 text-left font-medium transition-colors">Delete</button>
                                </div>
                              )}
                            </div>
                            
                            <h3 className={`text-lg font-bold mb-1 transition-colors ${isCurrent ? 'group-hover:text-pink-600 dark:group-hover:text-blue-400 text-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                              {course.name}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 transition-colors">{course.instructor}</p>
                            
                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div className="bg-pink-50 dark:bg-slate-800/50 p-3 rounded-xl transition-colors">
                                <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Grade</p>
                                <p className={`text-lg font-black transition-colors ${isCurrent ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}`}>{course.grade}</p>
                              </div>
                              <div className="bg-pink-50 dark:bg-slate-800/50 p-3 rounded-xl border border-pink-100 dark:border-slate-700/50 relative overflow-hidden transition-colors">
                                <div className={`absolute inset-0 opacity-10 ${course.color}`}></div>
                                <p className="text-[10px] uppercase text-slate-500 font-bold mb-1 relative z-10">Study Hours</p>
                                <p className={`text-lg font-black relative z-10 transition-colors ${isCurrent ? 'text-slate-800 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>{course.studyHours ? course.studyHours.toFixed(2) : '0.00'}h</p>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 transition-colors">
                                <span>{isCurrent ? 'Course Progress' : 'Completed'}</span>
                                <span>{course.progress}%</span>
                              </div>
                              <div className="w-full bg-pink-100 dark:bg-slate-800 rounded-full h-2 transition-colors">
                                <div className={`h-2 rounded-full ${isCurrent ? course.color : 'bg-slate-400 dark:bg-slate-600'}`} style={{ width: `${course.progress}%` }}></div>
                              </div>
                            </div>
                            
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              
              {data.courses.length === 0 && (
                 <EmptyState message="No courses available." icon={<BookOpen size={48}/>} actionLabel="Add Course" onAction={() => setShowCourseModal(true)} />
              )}
            </div>
          )}

          {/* TAB 3: ASSIGNMENTS & EXAMS */}
          {activeTab === 'assignments' && (
            <div className="animate-in slide-in-from-right-4 duration-300 relative">
               <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Assignment Manager</h2>
                <div className="flex gap-2">
                  <button onClick={() => setShowFilterModal(true)} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 border border-[#FE9EC7]/50 dark:border-transparent transition-all shadow-sm">
                    <Filter size={16}/> Filter {(taskFilter.priority !== 'All' || taskFilter.status !== 'All') && <span className="w-2 h-2 rounded-full bg-pink-500 dark:bg-blue-500"></span>}
                  </button>
                  <button onClick={() => setShowTaskModal(true)} className="bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-95 dark:hover:bg-blue-500 transition-all shadow-sm">
                    <Plus size={16}/> New Task
                  </button>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl overflow-visible shadow-sm dark:shadow-none transition-colors">
                <table className="w-full text-left text-sm">
                  <thead className="bg-pink-50/50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-b border-[#FE9EC7]/50 dark:border-slate-800 transition-colors">
                    <tr>
                      <th className="p-4 font-bold">Title</th>
                      <th className="p-4 font-bold">Course</th>
                      <th className="p-4 font-bold">Deadline</th>
                      <th className="p-4 font-bold">Priority</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right"></th> 
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FE9EC7]/50 dark:divide-slate-800/50 transition-colors">
                    {filteredAssignments.length > 0 ? filteredAssignments.map(a => (
                      <tr key={a.id} className="hover:bg-pink-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-slate-800 dark:text-white flex items-center gap-3 transition-colors">
                          <button 
                            onClick={() => handleToggleTaskCompleted(a.id)} 
                            className="text-slate-400 dark:text-slate-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                          >
                            {a.status === 'Completed' ? <CheckCircle size={18} className="text-emerald-500 dark:text-emerald-400 fill-emerald-500/20" /> : <Square size={18}/>}
                          </button>
                          <span className={a.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''}>{a.title}</span>
                        </td>
                        <td className="p-4 text-slate-500 dark:text-slate-400 font-medium transition-colors">{data.courses.find(c => c.id === a.courseId)?.code}</td>
                        <td className="p-4 font-medium text-slate-600 dark:text-slate-300 transition-colors">{a.deadline}</td>
                        <td className="p-4">
                          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${
                            a.priority === 'High' ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400' : 
                            a.priority === 'Medium' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 
                            'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          }`}>{a.priority}</span>
                        </td>
                        <td className="p-4">
                           <span className={`text-xs font-bold px-2 py-1 rounded-full border ${
                            a.status === 'Completed' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 
                            a.status === 'In Progress' ? 'border-pink-500 text-pink-600 dark:border-blue-500 dark:text-blue-400' : 'border-slate-400 text-slate-500 dark:border-slate-600 dark:text-slate-400'
                           }`}>{a.status}</span>
                        </td>
                        <td className="p-4 relative text-right">
                          <button onClick={() => setActiveDropdown(activeDropdown === a.id ? null : a.id)} className="text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white p-1 rounded-md transition-colors">
                            <MoreVertical size={16}/>
                          </button>
                          {activeDropdown === a.id && (
                            <div className="absolute right-8 top-4 bg-white dark:bg-slate-800 border border-pink-200 dark:border-slate-700 rounded-lg shadow-xl z-50 flex flex-col overflow-hidden w-28 text-left animate-in fade-in zoom-in-95 transition-colors">
                              <button onClick={() => { setEditingTask(a); setActiveDropdown(null); }} className="px-4 py-2 text-sm text-slate-700 dark:text-white hover:bg-pink-50 dark:hover:bg-slate-700 text-left font-medium transition-colors">Edit</button>
                              <button onClick={() => { data.setAssignments(prev => prev.filter(t => t.id !== a.id)); setActiveDropdown(null); }} className="px-4 py-2 text-sm text-rose-500 dark:text-rose-400 hover:bg-pink-50 dark:hover:bg-slate-700 text-left font-medium transition-colors">Delete</button>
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
              <div className="bg-white/90 dark:bg-slate-900/80 border border-[#FE9EC7] dark:border-slate-700 p-10 rounded-3xl text-center max-w-md w-full shadow-2xl relative overflow-hidden transition-colors duration-500">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FE9EC7] to-pink-400 dark:from-blue-500 dark:to-purple-500"></div>
                <h2 className="text-2xl font-black mb-2 text-slate-800 dark:text-white transition-colors">Focus Mode</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 transition-colors">Select an active course and start your study session.</p>
                
                <div className="mb-4 text-left">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase transition-colors">Select Course to Track Time</label>
                  <select 
                    value={selectedCourseId}
                    onChange={(e) => { setSelectedCourseId(e.target.value); setSelectedTaskId(''); }}
                    disabled={isTimerActive}
                    className="w-full bg-pink-50 dark:bg-slate-950 border border-[#FE9EC7]/50 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 transition-colors appearance-none disabled:opacity-50"
                  >
                    <option value="" disabled>-- Choose a Course --</option>
                    {currentSemesterCourses.map(c => (
                      <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                    ))}
                  </select>
                </div>

                {selectedCourseId && (
                  <div className="mb-8 text-left animate-in fade-in">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase transition-colors">Select Task (Optional)</label>
                    <select
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      disabled={isTimerActive}
                      className="w-full bg-pink-50 dark:bg-slate-950 border border-[#FE9EC7]/50 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 transition-colors appearance-none disabled:opacity-50"
                    >
                      <option value="">-- No Specific Task / General Study --</option>
                      {data.assignments
                        .filter(a => a.courseId === selectedCourseId && a.status !== 'Completed')
                        .map(a => <option key={a.id} value={a.id}>{a.title} ({a.status})</option>)}
                    </select>
                  </div>
                )}

                <div className="text-7xl font-mono font-black tracking-tight text-slate-800 dark:text-white mb-10 drop-shadow-sm dark:drop-shadow-lg transition-colors">
                  {formatTime(timerSeconds)}
                </div>

                <div className="flex justify-center gap-4">
                  {!isTimerActive ? (
                    <button onClick={handleStartSession} className="px-8 py-4 bg-slate-800 dark:bg-white text-white dark:text-black hover:opacity-90 rounded-full font-bold text-lg flex items-center gap-2 transition-all shadow-xl">
                      <Play size={20} className="fill-current"/> Start Learning
                    </button>
                  ) : (
                    <>
                      <button onClick={() => setIsTimerActive(false)} className="px-8 py-4 bg-amber-400 dark:bg-amber-500 text-slate-900 dark:text-black hover:opacity-90 rounded-full font-bold text-lg flex items-center gap-2 transition-all">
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
                <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">My Notes</h2>
                <button onClick={() => setShowNoteModal(true)} className="bg-[#FE9EC7] dark:bg-white text-slate-900 dark:text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-95 dark:hover:bg-slate-200 transition-colors shadow-sm">
                  <Plus size={16}/> Create Note
                </button>
              </div>

              {data.notes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {data.notes.map(note => (
                    <div key={note.id} className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 p-5 rounded-2xl hover:border-pink-300 dark:hover:border-slate-600 transition-colors shadow-sm dark:shadow-none">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                        <Bookmark size={14}/> {data.courses.find(c => c.id === note.courseId)?.code}
                      </div>
                      <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-2 transition-colors">{note.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 transition-colors">{note.date}</p>
                      <div className="flex flex-wrap gap-1">
                        {note.tags.map(t => <span key={t} className="text-[10px] font-bold px-2 py-1 bg-pink-100 dark:bg-slate-800 text-pink-700 dark:text-slate-300 rounded-md transition-colors">#{t}</span>)}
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
      {/* MODALS */}
      {/* ================================================= */}
      
      {showSemesterModal && (
        <ModalWrapper title="Create New Semester" onClose={() => setShowSemesterModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            setCurrentSemester(e.target.semesterName.value);
            setShowSemesterModal(false);
          }} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Semester Name</label>
              <input required name="semesterName" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="e.g. Spring 2027"/>
            </div>
            <p className="text-[11px] text-slate-500 italic">
              * Active courses from <strong>{currentSemester}</strong> will be grouped into the past. You will start a fresh new semester.
            </p>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Start Semester</button>
          </form>
        </ModalWrapper>
      )}

      {showCourseModal && (
        <ModalWrapper title="Create New Course" onClose={() => setShowCourseModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const newCourse: Course = {
              id: `c${Date.now()}`, name: e.target.name.value, code: e.target.code.value,
              instructor: e.target.instructor.value, credits: parseInt(e.target.credits.value),
              semester: currentSemester, progress: 0, grade: 'N/A', attendance: 100, studyHours: 0,
              color: ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-rose-500', 'bg-amber-500'][Math.floor(Math.random()*5)], status: 'Active'
            };
            data.setCourses(prev => [...prev, newCourse]);
            setShowCourseModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Course Name</label><input required name="name" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="e.g. Data Structures"/></div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Course Code</label><input required name="code" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="e.g. CS201"/></div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Instructor</label><input required name="instructor" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="e.g. Dr. Jane"/></div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Credits</label><input required name="credits" type="number" min="1" max="5" defaultValue="3" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors"/></div>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Save Course</button>
          </form>
        </ModalWrapper>
      )}

      {editingCourse && (
        <ModalWrapper title="Edit Course" onClose={() => setEditingCourse(null)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const scoreText = e.target.score.value;
            let newGrade = editingCourse.grade;
            
            if (scoreText !== "") {
              const score = parseFloat(scoreText);
              if (!isNaN(score)) {
                if (score >= 90) newGrade = 'A';
                else if (score >= 85) newGrade = 'B+';
                else if (score >= 80) newGrade = 'B';
                else if (score >= 75) newGrade = 'C+';
                else if (score >= 70) newGrade = 'C';
                else if (score >= 60) newGrade = 'D';
                else newGrade = 'F';
              }
            }

            data.setCourses(prev => prev.map(c => c.id === editingCourse.id ? { ...c, name: e.target.name.value, grade: newGrade } : c));
            setEditingCourse(null);
          }} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Course Name</label>
              <input required name="name" defaultValue={editingCourse.name} type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Final Score (0-100)</label>
              <input name="score" type="number" min="0" max="100" step="0.1" placeholder="Leave empty to keep current grade" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" />
            </div>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Update Course</button>
          </form>
        </ModalWrapper>
      )}

      {/* Task Modal - Form Thêm Task */}
      {showTaskModal && (
        <ModalWrapper title="Create New Task" onClose={() => setShowTaskModal(false)}>
           <form onSubmit={(e: any) => {
            e.preventDefault();
            const newTask: Assignment = {
              id: `a${Date.now()}`, title: e.target.title.value, courseId: e.target.courseId.value,
              priority: e.target.priority.value, deadline: e.target.deadline.value,
              status: 'Not Started', estimatedTime: e.target.estimatedTime.value
            };
            data.setAssignments(prev => [...prev, newTask]);
            setShowTaskModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Task Title</label><input required name="title" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Course</label>
              <select required name="courseId" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors">
                {currentSemesterCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Deadline</label><input required name="deadline" type="date" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
               <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Priority</label>
                  <select name="priority" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors">
                    <option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
                  </select>
               </div>
            </div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Est. Time (e.g. 2h)</label><input required name="estimatedTime" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Save Task</button>
          </form>
        </ModalWrapper>
      )}

      {showFilterModal && (
        <ModalWrapper title="Filter Tasks" onClose={() => setShowFilterModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-2">By Priority</label>
              <div className="flex gap-2">
                {['All', 'High', 'Medium', 'Low'].map(p => (
                  <button key={p} onClick={() => setTaskFilter(prev => ({ ...prev, priority: p }))} className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${taskFilter.priority === p ? 'bg-pink-500 dark:bg-blue-500 border-pink-500 dark:border-blue-500 text-white' : 'border-pink-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-pink-400 dark:hover:border-slate-500'}`}>{p}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-2">By Status</label>
              <div className="flex gap-2 flex-wrap">
                {['All', 'Not Started', 'In Progress', 'Completed'].map(s => (
                  <button key={s} onClick={() => setTaskFilter(prev => ({ ...prev, status: s }))} className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${taskFilter.status === s ? 'bg-pink-500 dark:bg-blue-500 border-pink-500 dark:border-blue-500 text-white' : 'border-pink-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-pink-400 dark:hover:border-slate-500'}`}>{s}</button>
                ))}
              </div>
            </div>
            <button onClick={() => setShowFilterModal(false)} className="w-full bg-[#FE9EC7] dark:bg-slate-800 hover:brightness-95 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Apply Filters</button>
          </div>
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
    <div className="fixed inset-0 z-50 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in transition-colors">
      <div className="bg-white dark:bg-slate-900 border border-[#FE9EC7]/50 dark:border-slate-700 rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 transition-colors text-slate-800 dark:text-white">
        <div className="flex justify-between items-center p-4 border-b border-pink-100 dark:border-slate-800 transition-colors">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 bg-pink-50 dark:bg-slate-800 rounded-lg transition-colors"><X size={16}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, sub, icon, trend }: any) {
  return (
    <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between shadow-sm dark:shadow-none hover:bg-white dark:hover:bg-slate-800/60 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wide transition-colors">{title}</span>
        <div className="p-1.5 bg-pink-50 dark:bg-slate-800/80 rounded-lg transition-colors">{icon}</div>
      </div>
      <div className="flex items-end gap-2 mt-2">
        <h3 className="text-2xl font-black leading-none text-slate-800 dark:text-white transition-colors">{value}</h3>
        {sub && <span className="text-sm font-medium text-slate-500 mb-0.5">{sub}</span>}
      </div>
      {trend && <div className="mt-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 w-fit px-2 py-0.5 rounded">{trend} vs last week</div>}
    </div>
  );
}

function InsightItem({ text }: { text: string }) {
  return (
    <li className="flex gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 items-start transition-colors">
      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-pink-500 dark:bg-indigo-400 shrink-0 shadow-[0_0_8px_rgba(236,72,153,0.8)] dark:shadow-[0_0_8px_rgba(129,140,248,0.8)] transition-colors"></div>
      <p>{text}</p>
    </li>
  );
}

function EmptyState({ message, icon, actionLabel, onAction }: { message: string, icon?: React.ReactNode, actionLabel?: string, onAction?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#FE9EC7] dark:border-slate-800 rounded-2xl bg-[#FE9EC7]/10 dark:bg-slate-900/30 transition-colors">
      <div className="text-slate-400 dark:text-slate-600 mb-4 transition-colors">{icon || <FolderOpen size={48} strokeWidth={1} />}</div>
      <p className="text-slate-500 dark:text-slate-400 font-medium mb-4 transition-colors">{message}</p>
      {actionLabel && (
        <button onClick={onAction} className="px-4 py-2 bg-[#FE9EC7] dark:bg-slate-800 hover:brightness-95 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-bold rounded-xl transition-colors shadow-sm">{actionLabel}</button>
      )}
    </div>
  );
}