import { useState, useMemo } from 'react';
import { 
  Target, Sprout, TrendingUp, AlertCircle, Plus, 
  CheckCircle2, Circle, X, BrainCircuit,
  Briefcase, GraduationCap, Link2, Trash2
} from 'lucide-react';

type Skill = { id: string; name: string; currentLevel: number; targetLevel: number; };
type PlanStep = { id: string; title: string; isCompleted: boolean; order: number; };
type ConnectedData = { id: string; source: 'student' | 'project' | 'habit' | 'other'; title: string; };

interface GrowthGoal {
  id: string; title: string; area: string; priority: 'Low' | 'Medium' | 'High';
  targetDate: string; status: 'Active' | 'Completed' | 'Archived';
  skills: Skill[]; planSteps: PlanStep[]; connectedData: ConnectedData[];
}

type NewGoalForm = Pick<GrowthGoal, 'title' | 'area' | 'priority' | 'targetDate'>;

function usePersonalGrowth() {
  const [goals, setGoals] = useState<GrowthGoal[]>([
    {
      id: 'g-1', title: 'Trở thành Data Analyst', area: 'Career', priority: 'High', targetDate: '2026-12-30', status: 'Active',
      skills: [
        { id: 's-1', name: 'SQL Cơ bản & Nâng cao', currentLevel: 40, targetLevel: 90 },
        { id: 's-2', name: 'Python (Pandas, NumPy)', currentLevel: 60, targetLevel: 85 },
      ],
      planSteps: [
        { id: 'p-1', title: 'Hoàn thành khóa SQL Bootcamp', isCompleted: true, order: 1 },
        { id: 'p-2', title: 'Giải 50 bài tập LeetCode Database', isCompleted: false, order: 2 },
      ],
      connectedData: [
        { id: 'c-1', source: 'student', title: 'Môn học: Cơ sở dữ liệu (GPA: 3.8)' },
        { id: 'c-2', source: 'project', title: 'Dự án: SmartRoute Optimizer' }
      ]
    },
    {
      id: 'g-2', title: 'Cải thiện Kỹ năng Thuyết trình', area: 'Soft Skills', priority: 'Medium', targetDate: '2026-05-15', status: 'Active',
      skills: [{ id: 's-3', name: 'Public Speaking', currentLevel: 30, targetLevel: 75 }],
      planSteps: [{ id: 'p-3', title: 'Thuyết trình đồ án giữa kỳ', isCompleted: false, order: 1 }],
      connectedData: []
    }
  ]);

  const calculateGoalProgress = (goal: GrowthGoal) => {
    if (goal.skills.length === 0 && goal.planSteps.length === 0) return 0;
    let skillProgress = 0;
    if (goal.skills.length > 0) {
      const totalCurrent = goal.skills.reduce((acc, s) => acc + s.currentLevel, 0);
      const totalTarget = goal.skills.reduce((acc, s) => acc + s.targetLevel, 0);
      skillProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;
    }
    let planProgress = 0;
    if (goal.planSteps.length > 0) {
      const completed = goal.planSteps.filter(p => p.isCompleted).length;
      planProgress = (completed / goal.planSteps.length) * 100;
    }
    if (goal.skills.length > 0 && goal.planSteps.length > 0) {
      return Math.round((skillProgress * 0.6) + (planProgress * 0.4));
    }
    return Math.round(skillProgress || planProgress);
  };

  const insights = useMemo(() => {
    const activeGoals = goals.filter(g => g.status === 'Active');
    if (activeGoals.length === 0) return { type: 'empty', message: 'Tạo mục tiêu mới để nhận đề xuất thực tế.' };
    
    let biggestGap = 0; let targetSkill: Skill | null = null; let relatedGoal: GrowthGoal | null = null;
    for (const goal of activeGoals) {
      for (const skill of goal.skills) {
        const gap = skill.targetLevel - skill.currentLevel;
        if (gap > biggestGap) { biggestGap = gap; targetSkill = skill; relatedGoal = goal; }
      }
    }

    if (targetSkill && relatedGoal) {
      return {
        type: 'actionable', title: `Tập trung vào: ${targetSkill.name}`,
        reason: `Kỹ năng này đang thiếu hụt lớn nhất (${biggestGap}%) để phục vụ mục tiêu ưu tiên cao "${relatedGoal.title}".`,
        action: 'Cập nhật kỹ năng'
      };
    }
    return { type: 'on_track', message: 'Bạn đang duy trì tiến độ rất tốt!' };
  }, [goals]);

  const lifeGarden = useMemo(() => {
    return goals.map(goal => {
      const prog = calculateGoalProgress(goal);
      let stage = '🌱 Hạt giống'; let color = 'text-emerald-500 dark:text-emerald-400';
      if (prog > 30) { stage = '🌿 Mầm non'; color = 'text-teal-500 dark:text-teal-400'; }
      if (prog > 70) { stage = '🌳 Cây trưởng thành'; color = 'text-green-600 dark:text-green-400'; }
      if (prog === 100) { stage = '🍎 Cây ra quả'; color = 'text-amber-500 dark:text-amber-400'; }
      return { id: goal.id, title: goal.title, stage, color, progress: prog };
    });
  }, [goals]);

  // Core Actions
  const addGoal = (goal: Omit<GrowthGoal, 'id' | 'skills' | 'planSteps' | 'connectedData' | 'status'>) => {
    const newGoal: GrowthGoal = { ...goal, id: `g-${Date.now()}`, status: 'Active', skills: [], planSteps: [], connectedData: [] };
    setGoals([...goals, newGoal]);
  };
  const updateGoal = (updatedGoal: GrowthGoal) => setGoals(goals.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  const deleteGoal = (goalId: string) => setGoals(goals.filter(g => g.id !== goalId));
  const togglePlanStep = (goalId: string, stepId: string) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, planSteps: g.planSteps.map(s => s.id === stepId ? { ...s, isCompleted: !s.isCompleted } : s) }));
  };
  const updateSkillLevel = (goalId: string, skillId: string, newLevel: number) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, skills: g.skills.map(s => s.id === skillId ? { ...s, currentLevel: newLevel } : s) }));
  };
  const addSkill = (goalId: string, name: string, targetLevel: number) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, skills: [...g.skills, { id: `s-${Date.now()}`, name, currentLevel: 0, targetLevel }] }));
  };
  const addPlanStep = (goalId: string, title: string) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, planSteps: [...g.planSteps, { id: `p-${Date.now()}`, title, isCompleted: false, order: g.planSteps.length + 1 }] }));
  };

  return { goals, insights, lifeGarden, calculateGoalProgress, addGoal, updateGoal, deleteGoal, togglePlanStep, updateSkillLevel, addSkill, addPlanStep };
}

export default function PersonalDashboard() {
  const { goals, insights, lifeGarden, calculateGoalProgress, addGoal, updateGoal, deleteGoal, togglePlanStep, updateSkillLevel, addSkill, addPlanStep } = usePersonalGrowth();
  const [selectedGoal, setSelectedGoal] = useState<GrowthGoal | null>(null);
  
  // UI States
  const [isGoalFormOpen, setIsGoalFormOpen] = useState(false);
  const [newGoalForm, setNewGoalForm] = useState<NewGoalForm>({ title: '', area: 'Career', priority: 'Medium', targetDate: '' });
  const [newSkill, setNewSkill] = useState({ name: '', target: 100 });
  const [newPlan, setNewPlan] = useState('');

  const handleCreateGoal = () => {
    if (!newGoalForm.title.trim()) return;
    addGoal(newGoalForm);
    setIsGoalFormOpen(false);
    setNewGoalForm({ title: '', area: 'Career', priority: 'Medium', targetDate: '' });
  };

  const syncSelectedGoal = (updatedGoal: GrowthGoal) => {
    updateGoal(updatedGoal);
    setSelectedGoal(updatedGoal);
  };

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

      <div className="relative z-10 p-6 flex flex-col h-full space-y-6 overflow-y-auto custom-scrollbar">
        
        {/* HEADER */}
        <div className="flex justify-between items-center bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800 p-5 rounded-2xl shadow-sm dark:shadow-none transition-colors">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
              <Sprout className="text-pink-500 dark:text-emerald-600 transition-colors" /> Personal Growth
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium transition-colors">Từ dữ liệu đến hành động. Quản lý mục tiêu và kỹ năng của bạn.</p>
          </div>
          <button onClick={() => setIsGoalFormOpen(true)} className="px-5 py-2.5 bg-[#FE9EC7] dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-bold rounded-xl hover:brightness-95 dark:hover:bg-slate-700 transition-all flex items-center gap-2 shadow-sm">
            <Plus size={16}/> New Goal
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          {/* CỘT TRÁI: INSIGHTS & GARDEN */}
          <div className="col-span-1 space-y-6">
            <div className="bg-gradient-to-br from-pink-100 to-rose-100 dark:from-blue-600 dark:to-indigo-800 rounded-2xl p-6 shadow-sm dark:shadow-xl border border-pink-200 dark:border-blue-400/30 relative overflow-hidden transition-colors">
              <BrainCircuit className="absolute -right-4 -bottom-4 w-32 h-32 text-pink-200/50 dark:text-white dark:opacity-10 transition-colors" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-pink-700 dark:text-blue-200 mb-4 flex items-center gap-2 transition-colors">
                <Target size={16} /> Next Focus
              </h3>
              {insights.type === 'actionable' ? (
                <div className="relative z-10">
                  <h4 className="text-xl font-bold mb-2 text-slate-800 dark:text-white transition-colors">{insights.title}</h4>
                  <p className="text-sm text-slate-700 dark:text-blue-100 mb-5 leading-relaxed bg-white/40 dark:bg-black/20 p-3 rounded-xl border border-white/60 dark:border-white/10 shadow-inner transition-colors">
                    <span className="font-semibold text-pink-600 dark:text-white transition-colors">Lý do:</span> {insights.reason}
                  </p>
                  <button className="px-4 py-2.5 bg-white dark:bg-white/10 backdrop-blur border border-pink-100 dark:border-white/20 text-pink-600 dark:text-white font-bold text-sm rounded-xl hover:bg-pink-50 dark:hover:bg-white dark:hover:text-indigo-700 transition-all shadow-sm w-full">
                    {insights.action}
                  </button>
                </div>
              ) : (
                <p className="text-sm text-slate-700 dark:text-blue-200 transition-colors">{insights.message}</p>
              )}
            </div>

            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none transition-colors">
              <h3 className="text-sm font-black text-slate-800 dark:text-emerald-400 mb-4 flex items-center gap-2 transition-colors">
                <Sprout size={18} className="text-pink-500 dark:text-emerald-500 transition-colors" /> Life Garden
              </h3>
              <div className="space-y-3">
                {lifeGarden.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3.5 bg-pink-50 dark:bg-slate-800/50 rounded-xl border border-pink-100 dark:border-slate-700 shadow-sm dark:shadow-none transition-colors">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors">{item.title}</p>
                      <p className={`text-sm font-black mt-0.5 drop-shadow-sm transition-colors ${item.color}`}>{item.stage}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-pink-200 dark:border-slate-700 flex items-center justify-center font-bold text-pink-600 dark:text-emerald-400 text-xs shadow-sm transition-colors">
                      {item.progress}%
                    </div>
                  </div>
                ))}
                {lifeGarden.length === 0 && <p className="text-sm text-slate-500">Chưa có mục tiêu nào được gieo mầm.</p>}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: ACTIVE GOALS */}
          <div className="col-span-1 lg:col-span-2 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-none p-6 flex flex-col transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-slate-800 dark:text-white transition-colors">Mục tiêu đang phát triển</h3>
              <span className="text-sm font-bold text-pink-600 dark:text-blue-400 px-3 py-1 bg-pink-50 dark:bg-blue-500/10 border border-pink-100 dark:border-blue-500/20 rounded-full shadow-sm transition-colors">{goals.filter(g => g.status === 'Active').length} Active</span>
            </div>

            {goals.length === 0 ? (
               <div className="flex-1 flex flex-col justify-center items-center text-slate-400">
                  <Target size={48} className="mb-4 opacity-50" />
                  <p>Không có mục tiêu nào. Nhấn "New Goal" để bắt đầu hành trình!</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {goals.map(goal => {
                  const progress = calculateGoalProgress(goal);
                  return (
                    <div 
                      key={goal.id} onClick={() => setSelectedGoal(goal)}
                      className={`p-5 border border-pink-100 dark:border-slate-700 rounded-2xl hover:border-pink-300 dark:hover:border-blue-500 transition-all cursor-pointer group bg-white dark:bg-slate-800/40 shadow-sm hover:shadow-md ${goal.status !== 'Active' ? 'opacity-60 grayscale' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="px-2.5 py-1 bg-pink-100 dark:bg-indigo-500/20 text-pink-700 dark:text-indigo-300 text-[10px] font-bold uppercase rounded-md shadow-sm border border-pink-200 dark:border-indigo-500/30 transition-colors">
                          {goal.area}
                        </span>
                        <div className="flex gap-2 items-center">
                           {goal.status !== 'Active' && <span className="text-[10px] font-bold text-slate-500 uppercase">{goal.status}</span>}
                           {goal.priority === 'High' && <AlertCircle size={18} className="text-rose-500 drop-shadow-sm" />}
                        </div>
                      </div>
                      <h4 className="text-base font-black text-slate-800 dark:text-white group-hover:text-pink-600 dark:group-hover:text-indigo-400 transition-colors mb-4 pr-2">
                        {goal.title}
                      </h4>
                      
                      <div className="mb-5">
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span className="text-slate-500 dark:text-slate-400 transition-colors">Tiến độ tổng thể</span>
                          <span className="text-pink-600 dark:text-indigo-400 transition-colors">{progress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner transition-colors">
                          <div className="h-full bg-[#FE9EC7] dark:bg-gradient-to-r dark:from-indigo-500 dark:to-blue-500 rounded-full transition-all duration-1000" style={{width: `${progress}%`}}></div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 font-bold pt-3 border-t border-pink-50 dark:border-slate-700/50 transition-colors">
                        <span className="flex items-center gap-1"><BrainCircuit size={16} className="text-pink-400 dark:text-indigo-400 transition-colors"/> {goal.skills.length} Skills</span>
                        <span className="flex items-center gap-1"><Link2 size={16} className="text-blue-400 dark:text-blue-500 transition-colors"/> {goal.connectedData.length} Sources</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: CREATE NEW GOAL */}
      {isGoalFormOpen && (
        <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg border border-pink-100 dark:border-slate-700 overflow-hidden">
             <div className="flex justify-between p-6 border-b border-pink-50 dark:border-slate-800">
               <h2 className="text-xl font-black text-slate-800 dark:text-white">Tạo Mục Tiêu Phát Triển</h2>
               <button onClick={() => setIsGoalFormOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X size={20}/></button>
             </div>
             <div className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Tên mục tiêu</label>
                 <input type="text" value={newGoalForm.title} onChange={e => setNewGoalForm({...newGoalForm, title: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm text-slate-800 dark:text-white outline-none focus:border-pink-500" placeholder="VD: Trở thành Data Analyst"/>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Lĩnh vực (Area)</label>
                    <select value={newGoalForm.area} onChange={e => setNewGoalForm({...newGoalForm, area: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm text-slate-800 dark:text-white outline-none focus:border-pink-500">
                      <option value="Career">Career</option>
                      <option value="Soft Skills">Soft Skills</option>
                      <option value="Health">Health</option>
                      <option value="Finance">Finance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Độ ưu tiên</label>
                    <select value={newGoalForm.priority} onChange={e => setNewGoalForm({...newGoalForm, priority: e.target.value as 'Low'|'Medium'|'High'})} className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm text-slate-800 dark:text-white outline-none focus:border-pink-500">
                      <option value="Low">Thấp</option>
                      <option value="Medium">Trung bình</option>
                      <option value="High">Cao</option>
                    </select>
                  </div>
               </div>
               <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Hạn chót (Target Date)</label>
                  <input type="date" value={newGoalForm.targetDate} onChange={e => setNewGoalForm({...newGoalForm, targetDate: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm text-slate-800 dark:text-white outline-none focus:border-pink-500"/>
               </div>
             </div>
             <div className="flex justify-end gap-3 p-6 border-t border-pink-50 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <button onClick={() => setIsGoalFormOpen(false)} className="px-5 py-2 text-sm font-bold text-slate-600 dark:text-slate-400">Hủy</button>
                <button onClick={handleCreateGoal} className="px-5 py-2 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl hover:brightness-95 transition-all">Lưu Mục Tiêu</button>
             </div>
           </div>
        </div>
      )}

      {/* MODAL CHI TIẾT & CHỈNH SỬA GOAL */}
      {selectedGoal && (
        <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden border border-[#FE9EC7]/50 dark:border-slate-700 flex flex-col transition-colors">
            
            <div className="p-6 border-b border-pink-100 dark:border-slate-800 flex justify-between items-start bg-white dark:bg-slate-900 z-10 transition-colors">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2.5 py-1 bg-pink-100 dark:bg-indigo-500/20 text-pink-700 dark:text-indigo-300 text-xs font-bold uppercase rounded-md shadow-sm border border-pink-200 dark:border-indigo-500/30 transition-colors">{selectedGoal.area}</span>
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400 transition-colors">Hạn chót: {selectedGoal.targetDate || 'Chưa đặt'}</span>
                  <select 
                     value={selectedGoal.status} 
                     onChange={(e) => syncSelectedGoal({...selectedGoal, status: e.target.value as any})}
                     className="ml-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded px-2 py-1 outline-none cursor-pointer"
                  >
                     <option value="Active">Active</option>
                     <option value="Completed">Completed</option>
                     <option value="Archived">Archived</option>
                  </select>
                </div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white transition-colors">{selectedGoal.title}</h2>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => { deleteGoal(selectedGoal.id); setSelectedGoal(null); }} className="p-2 bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-xl transition-colors shadow-sm"><Trash2 size={20} /></button>
                 <button onClick={() => setSelectedGoal(null)} className="p-2 bg-pink-50 dark:bg-slate-800 text-slate-500 hover:bg-pink-100 dark:hover:bg-slate-700 hover:text-slate-800 rounded-xl transition-colors shadow-sm"><X size={20} /></button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-8">
                {/* SKILLS SECTION */}
                <section>
                  <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2"><BrainCircuit size={18} className="text-pink-500 dark:text-blue-400"/> Mapping Kỹ Năng</h3></div>
                  <div className="space-y-4">
                    {selectedGoal.skills.map(skill => (
                      <div key={skill.id} className="bg-white dark:bg-slate-800/40 border border-pink-100 dark:border-slate-700 rounded-2xl p-4 shadow-sm transition-colors">
                        <div className="flex justify-between mb-2">
                          <span className="font-bold text-sm text-slate-800 dark:text-white transition-colors">{skill.name}</span>
                          <span className="text-xs font-black text-pink-600 dark:text-indigo-300 bg-pink-50 dark:bg-indigo-500/20 px-2 py-0.5 rounded border border-pink-100 dark:border-indigo-500/30">Mục tiêu: {skill.targetLevel}%</span>
                        </div>
                        <div className="relative pt-2">
                          <input type="range" min="0" max="100" value={skill.currentLevel} onChange={(e) => { updateSkillLevel(selectedGoal.id, skill.id, parseInt(e.target.value)); setSelectedGoal(goals.find(g => g.id === selectedGoal.id) || selectedGoal); }} className="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#FE9EC7] dark:accent-blue-500 shadow-inner"/>
                          <div className="text-xs text-pink-500 dark:text-blue-400 font-black mt-2">Hiện tại: {skill.currentLevel}%</div>
                        </div>
                      </div>
                    ))}
                    
                    {/* Add Skill Form */}
                    <div className="flex gap-2 items-center bg-slate-50 dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                       <input type="text" placeholder="Tên kỹ năng..." value={newSkill.name} onChange={e => setNewSkill({...newSkill, name: e.target.value})} className="flex-1 bg-transparent text-sm outline-none px-2 dark:text-white" />
                       <input type="number" placeholder="Target %" min="1" max="100" value={newSkill.target} onChange={e => setNewSkill({...newSkill, target: parseInt(e.target.value) || 0})} className="w-20 bg-transparent text-sm outline-none px-2 border-l border-slate-200 dark:border-slate-700 dark:text-white" />
                       <button onClick={() => { if(newSkill.name) { addSkill(selectedGoal.id, newSkill.name, newSkill.target); setNewSkill({name: '', target: 100}); } }} className="p-1.5 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white rounded-lg hover:brightness-95"><Plus size={16}/></button>
                    </div>
                  </div>
                </section>

                {/* CONNECTED DATA SECTION */}
                <section>
                  <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2"><Link2 size={18} className="text-indigo-500 dark:text-indigo-400"/> Dữ liệu liên kết (LifeOS)</h3></div>
                  <div className="space-y-2">
                     {selectedGoal.connectedData.length === 0 ? (
                        <p className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">Chưa có kết nối nào. (Hệ thống Data Integration sẽ gắn dữ liệu vào đây)</p>
                     ) : (
                        selectedGoal.connectedData.map(data => (
                           <div key={data.id} className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
                              <div className="p-1.5 bg-slate-100 dark:bg-slate-700 rounded-md text-slate-600 dark:text-slate-300">
                                 {data.source === 'student' && <GraduationCap size={16}/>}
                                 {data.source === 'project' && <Briefcase size={16}/>}
                                 {data.source !== 'student' && data.source !== 'project' && <Link2 size={16}/>}
                              </div>
                              <div>
                                 <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{data.source}</p>
                                 <p className="text-sm font-semibold text-slate-800 dark:text-white">{data.title}</p>
                              </div>
                           </div>
                        ))
                     )}
                  </div>
                </section>
              </div>
              
              {/* PLAN STEPS SECTION */}
              <div>
                <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2"><TrendingUp size={18} className="text-emerald-500 dark:text-emerald-400"/> Lộ trình Hành động (Plan)</h3></div>
                <div className="bg-white/60 dark:bg-slate-800/40 border border-pink-100 dark:border-slate-700 rounded-2xl p-3 shadow-sm space-y-2 transition-colors">
                  {selectedGoal.planSteps.map((step) => (
                    <div key={step.id} onClick={() => { togglePlanStep(selectedGoal.id, step.id); setSelectedGoal(goals.find(g => g.id === selectedGoal.id) || selectedGoal); }} className="group flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-pink-50 dark:border-slate-700 hover:border-pink-300 dark:hover:border-slate-500 cursor-pointer transition-all shadow-sm">
                      <button className={`flex-shrink-0 transition-colors ${step.isCompleted ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-500 group-hover:text-emerald-400'}`}>
                        {step.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <span className={`text-sm font-bold transition-all ${step.isCompleted ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-700 dark:text-slate-300'}`}>{step.title}</span>
                    </div>
                  ))}

                  {/* Add Plan Step Form */}
                  <div className="flex gap-2 items-center bg-slate-50 dark:bg-slate-900 p-2 rounded-xl mt-4 border border-slate-200 dark:border-slate-700">
                     <input type="text" placeholder="Thêm bước hành động..." value={newPlan} onChange={e => setNewPlan(e.target.value)} onKeyDown={(e) => { if(e.key === 'Enter' && newPlan) { addPlanStep(selectedGoal.id, newPlan); setNewPlan(''); } }} className="flex-1 bg-transparent text-sm outline-none px-2 dark:text-white" />
                     <button onClick={() => { if(newPlan) { addPlanStep(selectedGoal.id, newPlan); setNewPlan(''); } }} className="p-1.5 bg-emerald-500 text-white rounded-lg hover:brightness-95"><Plus size={16}/></button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
