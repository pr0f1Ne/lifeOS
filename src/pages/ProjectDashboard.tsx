import React, { useEffect, useState } from 'react';
import { useProjectContext } from '../ProjectContext';
import { 
  Search, Filter, Plus, Clock, CheckCircle2,
  AlertCircle, Layout, TrendingUp, X, ChevronDown, Calendar, CheckSquare,
  Target, Pin, Trash2, AlertTriangle, 
  Bookmark, FolderOpen // Import thêm icon cho Notes
} from 'lucide-react';

// ==========================================
// TYPES & HELPERS
// ==========================================
type ProjectNote = { id: string; title: string; content: string; projectId: string; date: string; tags: string[]; };

export default function ProjectDashboard({ onProjectClick }: { onProjectClick?: (projectId: string) => void }) {
  // STATE: Tabs & Notes
  const [activeTab, setActiveTab] = useState<'projects' | 'notes'>('projects');
  const [notes, setNotes] = useState<ProjectNote[]>([
    { id: 'n1', title: 'Q3 Planning', content: 'Cần phân bổ lại nguồn lực cho dự án mới.', projectId: '', date: new Date().toISOString().split('T')[0], tags: ['planning', 'roadmap'] }
  ]);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState<ProjectNote | null>(null);

  // STATE: Projects
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All'); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteProjectConfirm, setDeleteProjectConfirm] = useState<string | null>(null);
  
  const { projects, setProjects } = useProjectContext();

  const [newProjectForm, setNewProjectForm] = useState({
    title: '', description: '', startDate: '', endDate: ''
  });

  // Tính toán KPI cho Projects
  const validProjects = projects.filter((p: any) => p.status === 'Active' || p.status === 'Completed');
  const totalProgress = validProjects.reduce((sum: number, project: any) => {
    const projectProg = project.tasks.total > 0 ? (project.tasks.completed / project.tasks.total) * 100 : 0;
    return sum + projectProg;
  }, 0);
  
  const completionRate = validProjects.length > 0 ? Math.round(totalProgress / validProjects.length) : 0;

  const summaryStats = [
    { title: 'Active Projects', value: projects.filter((p: any) => p.status === 'Active').length.toString(), icon: <Layout size={24} className="text-pink-500 dark:text-blue-400" /> },
    { title: 'Tasks Due Today', value: '12', icon: <CheckCircle2 size={24} className="text-emerald-500 dark:text-emerald-400" /> },
    { title: 'Completion Rate', value: `${completionRate}%`, icon: <TrendingUp size={24} className="text-amber-500 dark:text-amber-400" /> },
    { title: 'Overdue Tasks', value: '3', icon: <AlertCircle size={24} className="text-rose-500 dark:text-rose-400" /> },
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
      id: `prj-${Date.now()}`, 
      title: newProjectForm.title, 
      description: newProjectForm.description || 'Chưa có mô tả chi tiết.',
      startDate: newProjectForm.startDate || new Date().toISOString().split('T')[0],
      endDate: newProjectForm.endDate || 'Chưa xác định',
      tag: 'New Project', 
      priority: 'Medium', 
      status: 'Active', 
      progress: 0, 
      daysLeft: calculatedDaysLeft, 
      members: ['PA'],
      tasks: { completed: 0, total: 0 } 
    };
    
    setProjects([newProject, ...projects]);
    setIsModalOpen(false);
    setNewProjectForm({ title: '', description: '', startDate: '', endDate: '' });
  };

  const handleTogglePin = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation(); 
    setProjects((prev: any[]) => prev.map((p: any) => p.id === projectId ? { ...p, isPinned: !(p as any).isPinned } : p));
  };

  const filteredProjects = projects.filter((project: any) => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) || project.tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'All' || project.status === activeFilter;
    return matchesSearch && matchesFilter;
  }).sort((a: any, b: any) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
      case 'Low': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

      <div className="relative z-10 p-6 flex flex-col h-full space-y-6 overflow-y-auto custom-scrollbar">
        
        {/* TABS NAVIGATION */}
        <div className="flex gap-1 border-b border-pink-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
          {['projects', 'notes'].map((tab) => (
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

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryStats.map((stat, index) => (
                <div key={index} className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none hover:shadow-md dark:hover:bg-slate-800/60 transition-all flex items-center gap-4">
                  <div className="p-3 bg-pink-50 dark:bg-slate-800/80 rounded-xl transition-colors">{stat.icon}</div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider transition-colors">{stat.title}</p>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white transition-colors">{stat.value}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* TOOLBAR */}
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col md:flex-row justify-between items-center gap-4 transition-colors relative z-30">
              <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input type="text" placeholder="Search projects..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-white/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 shadow-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-colors" />
                </div>
                <div className="relative">
                  <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="flex items-center justify-between gap-2 px-5 py-2.5 bg-white/60 dark:bg-slate-800 border border-pink-100 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-white shadow-sm w-full sm:w-40 hover:bg-pink-50 dark:hover:bg-slate-700 transition-colors">
                    <div className="flex items-center gap-2"><Filter size={16} /><span>{activeFilter === 'All' ? 'Filters' : activeFilter}</span></div><ChevronDown size={14} />
                  </button>
                  {isFilterOpen && (
                    <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-pink-100 dark:border-slate-700 rounded-xl shadow-xl z-20 py-2 transition-colors">
                      <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trạng thái</p>
                      {['All', 'Active', 'Completed', 'On Hold'].map(status => (
                        <button key={status} onClick={() => { setActiveFilter(status); setIsFilterOpen(false); }} className={`w-full text-left px-4 py-2 text-sm font-bold transition-colors ${activeFilter === status ? 'text-pink-600 bg-pink-50 dark:text-blue-400 dark:bg-blue-500/10' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>{status}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white rounded-xl text-sm font-bold hover:brightness-95 dark:hover:bg-blue-500 transition-all shadow-sm w-full md:w-auto">
                <Plus size={18} /><span>New Project</span>
              </button>
            </div>

            {/* PROJECT CARDS */}
            {filteredProjects.length === 0 ? (
              <div className="text-center py-12 bg-white/50 dark:bg-slate-900/30 backdrop-blur-md rounded-2xl border border-dashed border-[#FE9EC7] dark:border-slate-700 transition-colors">
                <p className="text-slate-500 dark:text-slate-400 font-bold">Không tìm thấy dự án nào phù hợp.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
                {filteredProjects.map((project: any) => (
                  <div 
                    key={project.id} 
                    onClick={() => onProjectClick ? onProjectClick(project.id) : alert('Chuyển hướng...')}
                    className="bg-white/90 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 shadow-sm dark:shadow-none border border-[#FE9EC7]/50 dark:border-slate-800 hover:border-pink-300 dark:hover:border-slate-600 hover:shadow-md dark:hover:bg-slate-800/60 transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <h3 className="text-lg font-black text-slate-800 dark:text-white line-clamp-1 transition-colors" title={project.title}>{project.title}</h3>
                          <button 
                            onClick={(e) => handleTogglePin(e, project.id)} 
                            className={`shrink-0 p-1.5 rounded-md transition-all hover:scale-110 ${(project as any).isPinned ? 'text-pink-500 bg-pink-50 dark:text-blue-400 dark:bg-slate-800' : 'text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400'}`}
                            title={(project as any).isPinned ? "Bỏ ghim" : "Ghim dự án"}
                          >
                            <Pin size={16} className={(project as any).isPinned ? 'fill-current' : ''} />
                          </button>
                          
                          <button 
                            onClick={(e) => { e.stopPropagation(); setDeleteProjectConfirm(project.id); }} 
                            className="shrink-0 p-1.5 rounded-md text-slate-300 hover:text-[#E53E3E] dark:text-slate-600 dark:hover:text-[#E53E3E] transition-all hover:scale-110"
                            title="Xóa dự án"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <span className={`text-[10px] uppercase font-black px-2.5 py-1 rounded-md border whitespace-nowrap transition-colors flex-shrink-0 ${getPriorityStyle(project.priority)}`}>{project.priority}</span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed transition-colors">
                        {project.description}
                      </p>

                      <div className="bg-pink-50/50 dark:bg-slate-800/40 border border-pink-100 dark:border-slate-700/50 rounded-xl p-3 mb-5 transition-colors">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={13} className="text-pink-400 dark:text-blue-400"/>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Start</span>
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{project.startDate}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-1.5">
                            <Target size={13} className="text-rose-400 dark:text-rose-400"/>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Deadline</span>
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{project.endDate}</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-pink-100 dark:border-slate-700/50">
                          <div className="flex items-center gap-1.5">
                            <CheckSquare size={13} className="text-emerald-500 dark:text-emerald-400"/>
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tasks</span>
                          </div>
                          <span className="text-xs font-bold text-pink-600 dark:text-blue-400">
                            {project.tasks.completed} / {project.tasks.total} Done
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto">
                      {(() => {
                        const currentProg = project.tasks.total > 0 ? Math.round((project.tasks.completed / project.tasks.total) * 100) : 0;
                        return (
                          <>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors">Progress</span>
                              <span className="text-sm font-black text-slate-800 dark:text-white transition-colors">{currentProg}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden transition-colors">
                              <div className={`h-full rounded-full transition-all duration-1000 ${project.status === 'Completed' || currentProg === 100 ? 'bg-emerald-500' : 'bg-[#FE9EC7] dark:bg-blue-500'}`} style={{ width: `${currentProg}%` }}></div>
                            </div>
                          </>
                        )
                      })()}

                      <div className="flex justify-between items-center pt-4 mt-3 border-t border-pink-100 dark:border-slate-800 transition-colors">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <Clock size={16} className={project.daysLeft <= 3 && project.status !== 'Completed' ? 'text-rose-500' : 'text-slate-400 dark:text-slate-500'} />
                          <span className={project.daysLeft <= 3 && project.status !== 'Completed' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}>
                            {project.status === 'Completed' ? 'Completed' : `${project.daysLeft} days left`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {project.members.slice(0, 3).map((member: any, i: number) => (
                              <div key={i} className="w-7 h-7 rounded-full bg-pink-100 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-[9px] text-pink-700 dark:text-slate-300 font-black shadow-sm transition-colors">{member}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: NOTES */}
        {activeTab === 'notes' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Project Notes</h2>
              <button onClick={() => setShowNoteModal(true)} className="bg-[#FE9EC7] dark:bg-white text-slate-900 dark:text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:brightness-95 dark:hover:bg-slate-200 transition-colors shadow-sm">
                <Plus size={16}/> Create Note
              </button>
            </div>

            {notes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {notes.map(note => (
                  <div key={note.id} className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 p-5 rounded-2xl hover:border-pink-300 dark:hover:border-slate-600 transition-colors shadow-sm dark:shadow-none flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                          <Bookmark size={14}/> {projects.find((p: any) => p.id === note.projectId)?.title || 'General'}
                        </div>
                        <button onClick={() => setEditingNote(note)} className="text-xs text-pink-500 hover:underline font-bold">Edit</button>
                      </div>
                      <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-1 transition-colors">{note.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 whitespace-pre-wrap">{note.content}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 mb-2">{note.date}</p>
                      <div className="flex flex-wrap gap-1">
                        {note.tags?.map(t => <span key={t} className="text-[10px] font-bold px-2 py-1 bg-pink-100 dark:bg-slate-800 text-pink-700 dark:text-slate-300 rounded-md transition-colors">#{t}</span>)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#FE9EC7] dark:border-slate-800 rounded-2xl bg-[#FE9EC7]/10 dark:bg-slate-900/30 transition-colors">
                <div className="text-slate-400 dark:text-slate-600 mb-4 transition-colors"><FolderOpen size={48} strokeWidth={1} /></div>
                <p className="text-slate-500 dark:text-slate-400 font-medium mb-4 transition-colors">No notes found.</p>
                <button onClick={() => setShowNoteModal(true)} className="px-4 py-2 bg-[#FE9EC7] dark:bg-slate-800 hover:brightness-95 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-bold rounded-xl transition-colors shadow-sm">Create Note</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================================================= */}
      {/* MODALS CỦA MODULE */}
      {/* ================================================= */}
      
      {/* MODAL: THÊM DỰ ÁN MỚI */}
      {isModalOpen && (
        <ModalWrapper title="Tạo dự án mới" onClose={() => setIsModalOpen(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Tên dự án *</label>
              <input type="text" placeholder="Ví dụ: Cập nhật UI Website..." value={newProjectForm.title} onChange={(e) => setNewProjectForm({...newProjectForm, title: e.target.value})} className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white placeholder-slate-400 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Mô tả</label>
              <textarea rows={3} placeholder="Mục tiêu của dự án này là gì?" value={newProjectForm.description} onChange={(e) => setNewProjectForm({...newProjectForm, description: e.target.value})} className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 resize-none text-slate-800 dark:text-white placeholder-slate-400 transition-colors"></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Ngày bắt đầu</label>
                <input type="date" max="9999-12-31" value={newProjectForm.startDate} onChange={(e) => setNewProjectForm({...newProjectForm, startDate: e.target.value})} className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-600 dark:text-slate-400 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Ngày kết thúc</label>
                <input type="date" max="9999-12-31" value={newProjectForm.endDate} onChange={(e) => setNewProjectForm({...newProjectForm, endDate: e.target.value})} className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-600 dark:text-slate-400 transition-colors" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-pink-100 dark:border-slate-800 transition-colors">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors">Hủy</button>
              <button onClick={handleCreateProject} className="px-6 py-2.5 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl hover:brightness-95 dark:hover:bg-blue-500 transition-colors shadow-sm">Tạo dự án</button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* MODAL: XÓA DỰ ÁN */}
      {deleteProjectConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white">
             <h3 className="text-lg font-black mb-2 flex items-center gap-2"><AlertTriangle className="text-red-500"/> Xác nhận xóa dự án</h3>
             <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Bạn có chắc chắn muốn xóa toàn bộ dự án này không? Dữ liệu bên trong sẽ bị mất và hành động này không thể hoàn tác.</p>
             <div className="flex justify-end gap-3">
               <button onClick={() => setDeleteProjectConfirm(null)} className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">Hủy</button>
               <button onClick={() => {
                  setProjects(projects.filter((p: any) => p.id !== deleteProjectConfirm));
                  setDeleteProjectConfirm(null);
               }} className="px-4 py-2 text-sm font-bold text-white bg-[#E53E3E] hover:bg-red-600 rounded-xl shadow-lg shadow-red-500/30 transition-colors">Xóa vĩnh viễn</button>
             </div>
           </div>
        </div>
      )}

      {/* MODAL: TẠO GHI CHÚ MỚI */}
      {showNoteModal && (
        <ModalWrapper title="Create New Note" onClose={() => setShowNoteModal(false)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            const newNote: ProjectNote = {
              id: `n${Date.now()}`,
              title: e.target.title.value,
              content: e.target.content.value,
              projectId: e.target.projectId.value,
              date: new Date().toISOString().split('T')[0],
              tags: e.target.tags.value ? e.target.tags.value.split(',').map((t: string) => t.trim()) : []
            };
            setNotes(prev => [...prev, newNote]);
            setShowNoteModal(false);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Title</label><input required name="title" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Project</label>
              <select name="projectId" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors">
                <option value="">General</option>
                {projects.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Content</label><textarea required name="content" rows={4} className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="Write your note here..."></textarea></div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Tags (comma separated)</label><input name="tags" type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" placeholder="e.g. meeting, planning" /></div>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Save Note</button>
          </form>
        </ModalWrapper>
      )}

      {/* MODAL: SỬA GHI CHÚ */}
      {editingNote && (
        <ModalWrapper title="Edit Note" onClose={() => setEditingNote(null)}>
          <form onSubmit={(e: any) => {
            e.preventDefault();
            setNotes(prev => prev.map(n => n.id === editingNote.id ? {
              ...n,
              title: e.target.title.value,
              content: e.target.content.value,
              projectId: e.target.projectId.value,
              tags: e.target.tags.value ? e.target.tags.value.split(',').map((t: string) => t.trim()) : []
            } : n));
            setEditingNote(null);
          }} className="space-y-4">
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Title</label><input required name="title" defaultValue={editingNote.title} type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Project</label>
              <select name="projectId" defaultValue={editingNote.projectId} className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors">
                <option value="">General</option>
                {projects.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Content</label><textarea required name="content" defaultValue={editingNote.content} rows={4} className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors"></textarea></div>
            <div><label className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">Tags (comma separated)</label><input name="tags" defaultValue={editingNote.tags?.join(', ')} type="text" className="w-full bg-pink-50 dark:bg-slate-900 border border-pink-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-pink-500 dark:focus:border-blue-500 outline-none transition-colors" /></div>
            <button type="submit" className="w-full bg-[#FE9EC7] dark:bg-blue-600 hover:brightness-95 dark:hover:bg-blue-500 text-slate-900 dark:text-white font-bold py-2 rounded-xl transition-all mt-4 shadow-sm">Update Note</button>
          </form>
        </ModalWrapper>
      )}

    </div>
  );
}

// ==========================================
// COMPONENT: MODAL WRAPPER
// ==========================================
function ModalWrapper({ children, title, onClose }: { children: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in transition-colors">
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