import React, { useState, useMemo } from 'react';
import { 
  Target, Sprout, TrendingUp, AlertCircle, Plus, 
  CheckCircle2, Circle, X, BrainCircuit,
  Briefcase, GraduationCap, Link2
} from 'lucide-react';

type Skill = { id: string; name: string; currentLevel: number; targetLevel: number; };
type PlanStep = { id: string; title: string; isCompleted: boolean; order: number; };
type ConnectedData = { id: string; source: 'student' | 'project' | 'habit'; title: string; };

interface GrowthGoal {
  id: string; title: string; area: string; priority: 'Low' | 'Medium' | 'High';
  targetDate: string; status: 'Active' | 'Completed' | 'Archived';
  skills: Skill[]; planSteps: PlanStep[]; connectedData: ConnectedData[];
}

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
      skillProgress = (totalCurrent / totalTarget) * 100;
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
    let activeGoals = goals.filter(g => g.status === 'Active');
    if (activeGoals.length === 0) return { type: 'empty', message: 'Tạo mục tiêu mới để nhận đề xuất.' };
    let biggestGap = 0; let targetSkill: Skill | null = null; let relatedGoal: GrowthGoal | null = null;
    activeGoals.forEach(goal => {
      goal.skills.forEach(skill => {
        const gap = skill.targetLevel - skill.currentLevel;
        if (gap > biggestGap) { biggestGap = gap; targetSkill = skill; relatedGoal = goal; }
      });
    });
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
      let stage = '🌱 Hạt giống'; let color = 'text-emerald-600';
      if (prog > 30) { stage = '🌿 Mầm non'; color = 'text-teal-600'; }
      if (prog > 70) { stage = '🌳 Cây trưởng thành'; color = 'text-green-700'; }
      if (prog === 100) { stage = '🍎 Cây ra quả'; color = 'text-amber-600'; }
      return { id: goal.id, title: goal.title, stage, color, progress: prog };
    });
  }, [goals]);

  const togglePlanStep = (goalId: string, stepId: string) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, planSteps: g.planSteps.map(s => s.id === stepId ? { ...s, isCompleted: !s.isCompleted } : s) }));
  };

  const updateSkillLevel = (goalId: string, skillId: string, newLevel: number) => {
    setGoals(goals.map(g => g.id !== goalId ? g : { ...g, skills: g.skills.map(s => s.id === skillId ? { ...s, currentLevel: newLevel } : s) }));
  };

  return { goals, insights, lifeGarden, calculateGoalProgress, togglePlanStep, updateSkillLevel };
}

export default function PersonalDashboard() {
  const { goals, insights, lifeGarden, calculateGoalProgress, togglePlanStep, updateSkillLevel } = usePersonalGrowth();
  const [selectedGoal, setSelectedGoal] = useState<GrowthGoal | null>(null);

  return (
    <div 
      className="relative min-h-full rounded-2xl overflow-hidden bg-cover bg-center shadow-sm"
      style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1542435503-956c469947f6?q=80&w=2000&auto=format&fit=crop")' }}
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>

      <div className="relative z-10 p-6 flex flex-col h-full space-y-6 overflow-y-auto">
        
        {/* HEADER */}
        <div className="flex justify-between items-center bg-gradient-to-r from-indigo-100/90 to-purple-100/90 backdrop-blur-md p-5 rounded-2xl border border-white/40 shadow-lg">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Sprout className="text-emerald-600" /> Personal Growth
            </h2>
            <p className="text-slate-600 text-sm mt-1 font-medium">Từ dữ liệu đến hành động. Quản lý mục tiêu và kỹ năng của bạn.</p>
          </div>
          <button className="px-5 py-2.5 bg-slate-800 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all flex items-center gap-2">
            <Plus size={16}/> New Goal
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          <div className="col-span-1 space-y-6">
            
            {/* NEXT FOCUS */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl p-6 text-white shadow-xl border border-blue-400/30 relative overflow-hidden">
              <BrainCircuit className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-10" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-200 mb-4 flex items-center gap-2">
                <Target size={16} /> Next Focus
              </h3>
              {insights.type === 'actionable' ? (
                <div className="relative z-10">
                  <h4 className="text-xl font-bold mb-2">{insights.title}</h4>
                  <p className="text-sm text-blue-100 mb-5 leading-relaxed bg-black/20 p-3 rounded-xl border border-white/10 shadow-inner">
                    <span className="font-semibold text-white">Lý do:</span> {insights.reason}
                  </p>
                  <button className="px-4 py-2.5 bg-white/10 backdrop-blur border border-white/20 text-white font-bold text-sm rounded-xl hover:bg-white hover:text-indigo-700 transition-all shadow-sm w-full">
                    {insights.action}
                  </button>
                </div>
              ) : (
                <p className="text-sm text-blue-200">{insights.message}</p>
              )}
            </div>

            {/* LIFE GARDEN */}
            <div className="bg-gradient-to-br from-emerald-100/90 to-teal-100/90 backdrop-blur-md border border-white/50 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-black text-emerald-900 mb-4 flex items-center gap-2">
                <Sprout size={18} className="text-emerald-700" /> Life Garden
              </h3>
              <div className="space-y-3">
                {lifeGarden.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3.5 bg-white/50 backdrop-blur-sm rounded-xl border border-white/60 shadow-sm">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{item.title}</p>
                      <p className={`text-sm font-black ${item.color} mt-0.5 drop-shadow-sm`}>{item.stage}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white to-emerald-50 border border-emerald-200 flex items-center justify-center font-bold text-emerald-800 text-xs shadow-sm">
                      {item.progress}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: Active Growth Goals - Đổi sang Gradient Xanh Dương/Tím thay vì Trắng */}
          <div className="col-span-1 lg:col-span-2 bg-gradient-to-br from-blue-50/90 to-indigo-100/90 backdrop-blur-md border border-white/50 rounded-2xl shadow-xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black text-indigo-950">Mục tiêu đang phát triển</h3>
              <span className="text-sm font-bold text-indigo-800 px-3 py-1 bg-white/60 border border-indigo-200 rounded-full shadow-sm">{goals.length} Active</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {goals.map(goal => {
                const progress = calculateGoalProgress(goal);
                return (
                  <div 
                    key={goal.id} 
                    onClick={() => setSelectedGoal(goal)}
                    className="p-5 border border-white/60 rounded-2xl hover:border-indigo-400 hover:shadow-xl transition-all cursor-pointer group bg-gradient-to-br from-blue-100/80 to-indigo-100/80 backdrop-blur-sm shadow-md"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="px-2.5 py-1 bg-indigo-500 text-white text-[10px] font-bold uppercase rounded-md shadow-sm">
                        {goal.area}
                      </span>
                      {goal.priority === 'High' && <AlertCircle size={18} className="text-red-500 drop-shadow-sm" />}
                    </div>
                    <h4 className="text-base font-black text-slate-800 group-hover:text-indigo-700 transition-colors mb-4 pr-2">
                      {goal.title}
                    </h4>
                    
                    <div className="mb-5">
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span className="text-slate-600">Tiến độ tổng thể</span>
                        <span className="text-indigo-700">{progress}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-300/50 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full transition-all duration-1000" style={{width: `${progress}%`}}></div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-indigo-900 font-bold pt-3 border-t border-indigo-200/50">
                      <span className="flex items-center gap-1"><BrainCircuit size={16} className="text-indigo-600"/> {goal.skills.length} Skills</span>
                      <span className="flex items-center gap-1"><Link2 size={16} className="text-blue-600"/> {goal.connectedData.length} Sources</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL CHI TIẾT */}
      {selectedGoal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-gradient-to-br from-indigo-50/95 to-purple-50/95 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-white flex flex-col">
            <div className="p-6 border-b border-indigo-200/50 flex justify-between items-start sticky top-0 bg-indigo-100/80 backdrop-blur-md z-10 shadow-sm">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2.5 py-1 bg-indigo-500 text-white text-xs font-bold uppercase rounded-md shadow-sm">{selectedGoal.area}</span>
                  <span className="text-sm font-bold text-slate-500">Hạn chót: {selectedGoal.targetDate}</span>
                </div>
                <h2 className="text-2xl font-black text-slate-800">{selectedGoal.title}</h2>
              </div>
              <button onClick={() => setSelectedGoal(null)} className="p-2 bg-white text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors shadow-sm border border-slate-200"><X size={20} /></button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-8">
                <section>
                  <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><BrainCircuit size={18} className="text-blue-600"/> Mapping Kỹ Năng</h3></div>
                  <div className="space-y-4">
                    {selectedGoal.skills.map(skill => (
                      <div key={skill.id} className="bg-gradient-to-br from-blue-100/80 to-cyan-100/80 border border-white/60 rounded-2xl p-4 shadow-sm">
                        <div className="flex justify-between mb-2">
                          <span className="font-bold text-sm text-slate-800">{skill.name}</span>
                          <span className="text-xs font-black text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded shadow-sm">Mục tiêu: {skill.targetLevel}%</span>
                        </div>
                        <div className="relative pt-2">
                          <input type="range" min="0" max="100" value={skill.currentLevel} onChange={(e) => updateSkillLevel(selectedGoal.id, skill.id, parseInt(e.target.value))} className="w-full h-2.5 bg-slate-200/80 rounded-lg appearance-none cursor-pointer accent-blue-600 shadow-inner"/>
                          <div className="text-xs text-blue-700 font-black mt-2">Hiện tại: {skill.currentLevel}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <div>
                <div className="flex justify-between items-center mb-4"><h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><TrendingUp size={18} className="text-emerald-600"/> Lộ trình Hành động (Plan)</h3></div>
                <div className="bg-gradient-to-br from-emerald-100/70 to-teal-100/70 border border-white/60 rounded-2xl p-3 shadow-sm space-y-2">
                  {selectedGoal.planSteps.map((step) => (
                    <div key={step.id} onClick={() => togglePlanStep(selectedGoal.id, step.id)} className="group flex items-center gap-3 p-3 rounded-xl bg-white/60 border border-white hover:border-emerald-400 cursor-pointer transition-all shadow-sm">
                      <button className={`flex-shrink-0 transition-colors ${step.isCompleted ? 'text-emerald-500' : 'text-slate-400 group-hover:text-emerald-500'}`}>
                        {step.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <span className={`text-sm font-bold transition-all ${step.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{step.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}