import React, { useState } from 'react';
import { 
  Layout, BarChart2, ListTodo, PieChart, MoreVertical, 
  Clock, CheckCircle2, Circle, Plus, X, ChevronRight, 
  Download, Activity
} from 'lucide-react';

export default function ProjectDetail() {
  const [activeTab, setActiveTab] = useState('kanban');
  const [projectProgress, setProjectProgress] = useState(60);
  
  // --- STATE: QUẢN LÝ TASKS ---
  const [tasks, setTasks] = useState([
    { id: 'T-1', title: 'Thiết kế Database CEX', priority: 'Urgent', subtasks: '2/5', dueDate: 'Hôm nay', assignee: 'PA', status: 'progress', isDone: false, est: '4h', act: '2h' },
    { id: 'T-2', title: 'Viết API Xử lý giao dịch', priority: 'High', subtasks: '1/3', dueDate: 'Ngày mai', assignee: 'PA', status: 'todo', isDone: false, est: '6h', act: '0h' },
    { id: 'T-3', title: 'Nghiên cứu mô hình Black-Litterman', priority: 'Medium', subtasks: '4/4', dueDate: 'Tuần trước', assignee: 'T2', status: 'review', isDone: false, est: '8h', act: '8h' },
    { id: 'T-4', title: 'Khởi tạo Repository', priority: 'Low', subtasks: '1/1', dueDate: 'Hoàn thành', assignee: 'PA', status: 'done', isDone: true, est: '1h', act: '1h' },
  ]);

  // --- STATE: TƯƠNG TÁC UI ---
  const [toast, setToast] = useState<{show: boolean, message: string}>({ show: false, message: '' });
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [quickAddCol, setQuickAddCol] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');

  const columns = [
    { id: 'todo', title: 'TO DO', color: 'bg-status-todo' },
    { id: 'progress', title: 'IN PROGRESS', color: 'bg-status-progress' },
    { id: 'review', title: 'IN REVIEW', color: 'bg-status-review' },
    { id: 'done', title: 'DONE', color: 'bg-status-done' },
  ];

  // --- LOGIC KANBAN ---
  const handleQuickTick = (taskId: string) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        showToast(`Đã hoàn thành Task [${t.title}]! Tiến độ dự án +5%`);
        setProjectProgress(prev => Math.min(prev + 5, 100));
        return { ...t, status: 'done', isDone: true };
      }
      return t;
    }));
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => { setDraggedTaskId(taskId); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    if (!draggedTaskId) return;
    setTasks(tasks.map(t => {
      if (t.id === draggedTaskId) {
        if (targetStatus === 'done' && !t.isDone) {
          setProjectProgress(prev => Math.min(prev + 5, 100));
          showToast(`Đã kéo Task [${t.title}] sang Done!`);
        }
        return { ...t, status: targetStatus, isDone: targetStatus === 'done' };
      }
      return t;
    }));
    setDraggedTaskId(null);
  };

  const handleQuickAdd = (e: React.KeyboardEvent, status: string) => {
    if (e.key === 'Enter' && quickAddTitle.trim() !== '') {
      const newTask = { id: `T-${Date.now()}`, title: quickAddTitle, priority: 'Medium', subtasks: '0/0', dueDate: 'Chưa đặt', assignee: 'PA', status: status, isDone: status === 'done', est: '0h', act: '0h' };
      setTasks([...tasks, newTask]);
      setQuickAddTitle('');
      setQuickAddCol(null);
    }
  };

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 4000);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'text-priority-urgentText bg-priority-urgentBg border-priority-urgentText/20';
      case 'High': return 'text-priority-highText bg-priority-highBg border-priority-highText/20';
      case 'Medium': return 'text-priority-mediumText bg-priority-mediumBg border-priority-mediumText/20';
      case 'Low': return 'text-priority-lowText bg-priority-lowBg border-priority-lowText/20';
      default: return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 relative overflow-hidden">
      {/* --- HEADER & TABS --- */}
      <div className="bg-bg-card border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-page-title text-slate-800">SakBih Exchange (CEX)</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-subtext text-slate-500 font-medium">Tiến độ Sprint: {projectProgress}%</span>
              <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${projectProgress}%` }}></div>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
             <button className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-blue-700 shadow-sm flex items-center gap-2">
               <Plus size={16}/> New Task
             </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-slate-100 pb-2 overflow-x-auto">
          <TabButton icon={<Layout size={16} />} label="Kanban Board" isActive={activeTab === 'kanban'} onClick={() => setActiveTab('kanban')} />
          <TabButton icon={<BarChart2 size={16} />} label="Gantt Chart" isActive={activeTab === 'gantt'} onClick={() => setActiveTab('gantt')} />
          <TabButton icon={<ListTodo size={16} />} label="Task List" isActive={activeTab === 'list'} onClick={() => setActiveTab('list')} />
          <TabButton icon={<PieChart size={16} />} label="Reports" isActive={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
        </div>
      </div>

      {/* --- TAB 1: KANBAN BOARD --- */}
      {activeTab === 'kanban' && (
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 items-start">
          {columns.map((col) => {
            const colTasks = tasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className="min-w-[300px] flex-1 flex flex-col gap-3" onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, col.id)}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${col.color}`}></div>
                    <h3 className="text-sm font-bold text-slate-700">{col.title}</h3>
                    <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">{colTasks.length}</span>
                  </div>
                </div>
                <div className={`flex flex-col gap-3 min-h-[150px] bg-slate-100/50 rounded-xl p-2 border-2 border-transparent transition-colors ${draggedTaskId ? 'hover:border-primary/30 hover:bg-blue-50/30' : ''}`}>
                  {colTasks.map(task => (
                    <div key={task.id} draggable onDragStart={(e) => handleDragStart(e, task.id)} className={`group bg-bg-card rounded-lg p-3.5 shadow-sm border border-slate-200 hover:shadow-md hover:border-primary/40 transition-all cursor-grab active:cursor-grabbing flex flex-col gap-3 ${task.isDone ? 'opacity-60 grayscale-[30%]' : ''}`}>
                      <div className="flex justify-between items-start">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getPriorityBadge(task.priority)}`}>{task.priority}</span>
                      </div>
                      <div className="flex gap-2.5 items-start">
                        <button onClick={() => handleQuickTick(task.id)} className="mt-0.5 text-slate-300 hover:text-status-done transition-colors flex-shrink-0">
                          {task.isDone ? <CheckCircle2 size={18} className="text-status-done" /> : <Circle size={18} />}
                        </button>
                        <div>
                          <h4 className={`text-sm font-semibold leading-snug transition-all ${task.isDone ? 'text-slate-400 line-through' : 'text-slate-700 group-hover:text-primary'}`}>{task.title}</h4>
                          <div className="flex items-center gap-3 mt-1.5"><span className="text-xs text-slate-500 flex items-center gap-1 font-medium"><ListTodo size={13} /> {task.subtasks} subtasks</span></div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-1 pt-3 border-t border-slate-100">
                        <div className="w-6 h-6 rounded-full bg-secondary border-2 border-white flex items-center justify-center text-[10px] text-white font-bold shadow-sm">{task.assignee}</div>
                        <span className={`text-[11px] font-semibold flex items-center gap-1 ${task.dueDate === 'Hôm nay' && !task.isDone ? 'text-priority-urgentText' : 'text-slate-500'}`}><Clock size={12} /> {task.dueDate}</span>
                      </div>
                    </div>
                  ))}
                  {quickAddCol === col.id ? (
                    <div className="bg-white rounded-lg p-3 shadow-sm border border-primary">
                      <input type="text" autoFocus placeholder="Nhập tên Task & Enter..." value={quickAddTitle} onChange={(e) => setQuickAddTitle(e.target.value)} onKeyDown={(e) => handleQuickAdd(e, col.id)} className="w-full text-sm outline-none text-slate-700" />
                      <div className="flex justify-between mt-3 items-center">
                        <span className="text-[10px] text-slate-400">Nhấn Enter để lưu</span>
                        <button onClick={() => setQuickAddCol(null)} className="text-slate-400 hover:text-red-500"><X size={14} /></button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setQuickAddCol(col.id)} className="flex items-center gap-2 text-sm text-slate-500 font-medium p-2.5 hover:bg-white hover:text-primary rounded-lg transition-colors border border-transparent hover:border-slate-200"><Plus size={16} /> Add Task</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- TAB 2: GANTT CHART VIEW --- */}
      {activeTab === 'gantt' && (
        <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-sm">
          {/* Calendar Header */}
          <div className="flex border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
            <div className="w-1/3 p-4 border-r border-slate-200 flex items-center">Task Name</div>
            <div className="w-2/3 flex">
              {['Mon 12', 'Tue 13', 'Wed 14', 'Thu 15', 'Fri 16', 'Sat 17', 'Sun 18'].map(day => (
                <div key={day} className="flex-1 p-4 border-r border-slate-200 text-center text-xs truncate">{day}</div>
              ))}
            </div>
          </div>
          {/* Gantt Body */}
          <div className="flex-1 overflow-y-auto">
            {tasks.map((task, i) => (
              <div key={task.id} className="flex border-b border-slate-100 hover:bg-slate-50 group">
                <div className="w-1/3 p-4 border-r border-slate-200 flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">{task.assignee}</div>
                  <span className={`text-sm truncate ${task.isDone ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.title}</span>
                </div>
                {/* Timeline Grid (Giả lập vị trí bar bằng padding/margin) */}
                <div className="w-2/3 flex relative p-2 items-center">
                  {/* Lưới dọc */}
                  {[...Array(7)].map((_, idx) => <div key={idx} className="flex-1 border-r border-dashed border-slate-200 h-full absolute top-0" style={{left: `${(idx/7)*100}%`}}></div>)}
                  
                  {/* Task Bar giả lập */}
                  <div 
                    className={`h-8 rounded-md shadow-sm relative z-10 flex items-center px-3 cursor-ew-resize hover:opacity-90 ${task.isDone ? 'bg-status-done text-white' : 'bg-primary text-white'}`}
                    style={{ 
                      marginLeft: `${(i % 3) * 14}%`, 
                      width: `${30 + (i % 2) * 20}%` 
                    }}
                  >
                    <span className="text-xs font-medium truncate">{task.title}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- TAB 3: TASK LIST VIEW --- */}
      {activeTab === 'list' && (
        <div className="flex-1 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-bold text-slate-500">
                <th className="p-4 w-10"></th>
                <th className="p-4">Task Name</th>
                <th className="p-4">Assignee</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Est. Hrs</th>
                <th className="p-4">Act. Hrs</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-700 divide-y divide-slate-100">
              {tasks.map(task => (
                <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                     <button onClick={() => handleQuickTick(task.id)} className="text-slate-300 hover:text-status-done">
                        {task.isDone ? <CheckCircle2 size={18} className="text-status-done" /> : <Circle size={18} />}
                     </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <ChevronRight size={16} className="text-slate-400 cursor-pointer hover:text-slate-600"/>
                      <span className={`font-medium ${task.isDone ? 'text-slate-400 line-through' : ''}`}>{task.title}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center text-[10px] font-bold">{task.assignee}</div>
                    </div>
                  </td>
                  <td className="p-4"><span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getPriorityBadge(task.priority)}`}>{task.priority}</span></td>
                  <td className={`p-4 font-medium ${task.dueDate === 'Hôm nay' && !task.isDone ? 'text-red-500' : 'text-slate-500'}`}>{task.dueDate}</td>
                  <td className="p-4 text-slate-500">{task.est}</td>
                  <td className="p-4 font-semibold text-primary">{task.act}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- TAB 4: REPORTS & ANALYTICS --- */}
      {activeTab === 'reports' && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-y-auto">
          {/* Pie Chart Mock */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
            <h3 className="text-sm font-bold text-slate-700 mb-6 self-start w-full border-b border-slate-100 pb-2">Task Status</h3>
            <div className="relative w-40 h-40 rounded-full border-[16px] border-slate-100 flex items-center justify-center" 
                 style={{ borderRightColor: '#38A169', borderBottomColor: '#38A169', borderLeftColor: '#3182CE' }}>
               <div className="text-center">
                 <span className="block text-3xl font-bold text-slate-800">4</span>
                 <span className="text-xs text-slate-500 uppercase font-bold">Total</span>
               </div>
            </div>
            <div className="flex gap-4 mt-8 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-status-done rounded-full"></div> Done (50%)</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-status-progress rounded-full"></div> In Prog (25%)</span>
            </div>
          </div>

          {/* Bar Chart Mock (Workload) */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm col-span-1 lg:col-span-2 flex flex-col">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-700">Member Workload (Hours)</h3>
              <button className="flex items-center gap-1 text-xs text-primary font-bold hover:underline"><Download size={14}/> Export PDF</button>
            </div>
            <div className="flex-1 flex items-end gap-8 pt-4 px-4">
              {/* Cột PA */}
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-blue-100 rounded-t-md relative flex items-end justify-center group h-[120px]">
                  <div className="w-full bg-primary rounded-t-md transition-all h-[75%]"></div>
                  <span className="absolute -top-6 text-xs font-bold text-slate-600 opacity-0 group-hover:opacity-100">10h / 40h</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center text-xs font-bold">PA</div>
              </div>
              {/* Cột T2 */}
              <div className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-blue-100 rounded-t-md relative flex items-end justify-center group h-[120px]">
                  <div className="w-full bg-status-review rounded-t-md transition-all h-[95%]"></div>
                  <span className="absolute -top-6 text-xs font-bold text-red-500 opacity-0 group-hover:opacity-100">Overload!</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold">T2</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TOAST NOTIFICATION --- */}
      {toast.show && (
        <div className="absolute bottom-6 right-6 bg-slate-800 text-white px-5 py-3 rounded-lg shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in duration-300 z-50">
          <div className="bg-status-done rounded-full p-1"><CheckCircle2 size={16} className="text-white" /></div>
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

function TabButton({ icon, label, isActive, onClick }: any) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all border-b-2 rounded-t-lg whitespace-nowrap ${isActive ? 'text-primary border-primary bg-blue-50/50' : 'text-slate-500 border-transparent hover:text-slate-700 hover:bg-slate-50'}`}>
      {icon} {label}
    </button>
  );
}