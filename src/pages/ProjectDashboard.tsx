import React, { useState } from 'react';
import { 
  Search, Filter, Plus, Clock, Users, CheckCircle2, 
  AlertCircle, Layout, TrendingUp, X, ChevronDown
} from 'lucide-react';

export default function ProjectDashboard({ onProjectClick }: { onProjectClick?: (projectId: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All'); 
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newProjectForm, setNewProjectForm] = useState({
    title: '', description: '', startDate: '', endDate: ''
  });

  const [projects, setProjects] = useState([
    { id: 'prj-1', title: 'SakBih Exchange', tag: 'CEX Platform', priority: 'Urgent', status: 'Active', progress: 85, daysLeft: 2, members: ['PA', 'T2', 'M1', 'K9'] },
    { id: 'prj-2', title: 'SmartRoute Optimizer', tag: 'Data Analysis', priority: 'High', status: 'Active', progress: 45, daysLeft: 12, members: ['PA', 'L4'] },
    { id: 'prj-3', title: 'Professional Portfolio', tag: 'Frontend', priority: 'Medium', status: 'Completed', progress: 100, daysLeft: 0, members: ['PA'] },
    { id: 'prj-4', title: 'Database Query Optimization', tag: 'Backend', priority: 'Low', status: 'On Hold', progress: 30, daysLeft: 18, members: ['PA', 'H2', 'N5'] }
  ]);

  const summaryStats = [
    { title: 'Active Projects', value: projects.filter(p => p.status === 'Active').length.toString(), icon: <Layout size={24} className="text-white" />, gradient: 'from-blue-100/90 to-cyan-100/90', iconBg: 'bg-blue-500', textClass: 'text-blue-950', labelClass: 'text-blue-900' },
    { title: 'Tasks Due Today', value: '12', icon: <CheckCircle2 size={24} className="text-white" />, gradient: 'from-indigo-100/90 to-purple-100/90', iconBg: 'bg-indigo-500', textClass: 'text-indigo-950', labelClass: 'text-indigo-900' },
    { title: 'Completion Rate', value: '68%', icon: <TrendingUp size={24} className="text-white" />, gradient: 'from-emerald-100/90 to-teal-100/90', iconBg: 'bg-emerald-500', textClass: 'text-emerald-950', labelClass: 'text-emerald-900' },
    { title: 'Overdue Tasks', value: '3', icon: <AlertCircle size={24} className="text-white" />, gradient: 'from-rose-100/90 to-red-100/90', iconBg: 'bg-red-500', textClass: 'text-red-950', labelClass: 'text-red-900' },
  ];

  const handleCreateProject = () => {
    if (!newProjectForm.title.trim()) {
      alert('Vui lòng nhập tên dự án!'); return;
    }
    let calculatedDaysLeft = 0;
    if (newProjectForm.endDate) {
      const end = new Date(newProjectForm.endDate);
      const today = new Date();
      end.setHours(0, 0, 0, 0); today.setHours(0, 0, 0, 0);
      const diffTime = end.getTime() - today.getTime();
      calculatedDaysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (calculatedDaysLeft < 0) calculatedDaysLeft = 0;
    }
    const newProject = {
      id: `prj-${Date.now()}`, title: newProjectForm.title, tag: 'New Project', priority: 'Medium', status: 'Active', progress: 0, daysLeft: calculatedDaysLeft, members: ['PA'], 
    };
    setProjects([newProject, ...projects]);
    setIsModalOpen(false);
    setNewProjectForm({ title: '', description: '', startDate: '', endDate: '' });
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) || project.tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'All' || project.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-500 text-white shadow-sm';
      case 'High': return 'bg-orange-500 text-white shadow-sm';
      case 'Medium': return 'bg-amber-400 text-slate-800 shadow-sm';
      case 'Low': return 'bg-emerald-500 text-white shadow-sm';
      default: return 'bg-slate-300 text-slate-700';
    }
  };

  return (
    <div 
      className="relative min-h-full rounded-2xl overflow-hidden bg-cover bg-center shadow-sm"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop")' }}
    >
      {/* Overlay nền */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>

      <div className="relative z-10 p-6 flex flex-col h-full space-y-6 overflow-y-auto">
        
        {/* SUMMARY CARDS - Gradient */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryStats.map((stat, index) => (
            <div key={index} className={`bg-gradient-to-br ${stat.gradient} backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xl flex items-center gap-4`}>
              <div className={`w-14 h-14 rounded-xl ${stat.iconBg} flex items-center justify-center shadow-inner`}>{stat.icon}</div>
              <div>
                <p className={`text-[11px] ${stat.labelClass} font-bold uppercase tracking-wider`}>{stat.title}</p>
                <h3 className={`text-3xl font-black ${stat.textClass}`}>{stat.value}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* TOOLBAR */}
        <div className="bg-gradient-to-r from-slate-100/90 to-slate-200/90 backdrop-blur-md border border-white/60 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4 relative">
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="text" placeholder="Search projects..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-white/60 border border-white rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
            </div>
            <div className="relative">
              <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="flex items-center justify-between gap-2 px-5 py-2.5 bg-white/60 border border-white rounded-xl text-sm font-bold text-slate-700 shadow-sm w-full sm:w-40 hover:bg-white transition-colors">
                <div className="flex items-center gap-2"><Filter size={16} /><span>{activeFilter === 'All' ? 'Filters' : activeFilter}</span></div><ChevronDown size={14} />
              </button>
              {isFilterOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl z-20 py-2">
                  <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trạng thái</p>
                  {['All', 'Active', 'Completed', 'On Hold'].map(status => (
                    <button key={status} onClick={() => { setActiveFilter(status); setIsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-sm font-bold transition-colors ${activeFilter === status ? 'text-indigo-600 bg-indigo-50' : 'text-slate-700 hover:bg-slate-50'}`}>{status}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-blue-500/40 transition-all w-full md:w-auto border border-blue-500">
            <Plus size={18} /><span>New Project</span>
          </button>
        </div>

        {/* PROJECT CARDS - Gradient Thay vì Trắng */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 bg-white/30 backdrop-blur-md rounded-2xl border border-white/50">
            <p className="text-slate-200 font-bold">Không tìm thấy dự án nào phù hợp.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
            {filteredProjects.map((project) => (
              <div 
                key={project.id} 
                onClick={() => onProjectClick ? onProjectClick(project.id) : alert('Chuyển hướng...')}
                // SỬ DỤNG GRADIENT XANH DƯƠNG NHẠT
                className="bg-gradient-to-br from-blue-100/80 to-indigo-100/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/60 hover:border-blue-300 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between min-h-[200px]"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-black text-indigo-950 line-clamp-1 pr-2">{project.title}</h3>
                    <span className={`text-[10px] uppercase font-black px-2.5 py-1 rounded-md whitespace-nowrap ${getPriorityStyle(project.priority)}`}>{project.priority}</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <p className="text-xs text-indigo-800 font-bold">{project.tag}</p>
                    <span className="text-[10px] text-indigo-300">•</span>
                    <p className={`text-xs font-black ${project.status === 'Active' ? 'text-blue-600' : project.status === 'Completed' ? 'text-emerald-600' : 'text-slate-500'}`}>{project.status}</p>
                  </div>
                </div>

                <div className="my-5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-indigo-700">Progress</span>
                    <span className="text-sm font-black text-indigo-950">{project.progress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-white/50 rounded-full overflow-hidden shadow-inner border border-white/40">
                    <div className={`h-full rounded-full transition-all duration-1000 ${project.status === 'Completed' ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'}`} style={{ width: `${project.progress}%` }}></div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-indigo-200/50">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Clock size={16} className={project.daysLeft <= 3 && project.status !== 'Completed' ? 'text-red-500' : 'text-indigo-600'} />
                    <span className={project.daysLeft <= 3 && project.status !== 'Completed' ? 'text-red-600' : 'text-indigo-800'}>
                      {project.status === 'Completed' ? 'Done' : `${project.daysLeft} days left`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 3).map((member, i) => (
                        <div key={i} className="w-8 h-8 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-[10px] text-white font-black shadow-sm">{member}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-gradient-to-br from-slate-50 to-indigo-50/90 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-lg border border-white overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b border-indigo-100">
                <h2 className="text-xl font-black text-slate-800">Tạo dự án mới</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 bg-white rounded-xl shadow-sm border border-slate-100"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tên dự án *</label>
                  <input type="text" placeholder="Ví dụ: Cập nhật UI Website..." value={newProjectForm.title} onChange={(e) => setNewProjectForm({...newProjectForm, title: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Mô tả</label>
                  <textarea rows={3} placeholder="Mục tiêu của dự án này là gì?" value={newProjectForm.description} onChange={(e) => setNewProjectForm({...newProjectForm, description: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none shadow-sm"></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Ngày bắt đầu</label>
                    <input type="date" max="9999-12-31" value={newProjectForm.startDate} onChange={(e) => setNewProjectForm({...newProjectForm, startDate: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm text-slate-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Ngày kết thúc</label>
                    <input type="date" max="9999-12-31" value={newProjectForm.endDate} onChange={(e) => setNewProjectForm({...newProjectForm, endDate: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 shadow-sm text-slate-600" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-6 border-t border-indigo-100 bg-white/50">
                <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Hủy</button>
                <button onClick={handleCreateProject} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-colors shadow-sm">Tạo dự án</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}