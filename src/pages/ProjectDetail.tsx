import React, { useState, useEffect, useMemo } from "react";
import { useProjectContext } from "../ProjectContext"; // Đảm bảo đường dẫn này khớp với thư mục của bạn
import {
  Layout,
  BarChart2,
  ListTodo,
  PieChart,
  MoreVertical,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  X,
  Download,
  Activity,
  Flag,
  Calendar,
  Lock,
  Link2,
  AlertTriangle,
  TrendingUp,
  Users,
  Trash2,
  Edit2,
  Undo2,
  ListFilter,
  Maximize2,
  Minimize2,
  CheckSquare,
  Square,
} from "lucide-react";

// Component Nảy số mượt mà (Counter Animation)
function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (display !== value) {
      const step = value > display ? 1 : -1;
      const timer = setInterval(() => {
        setDisplay((prev) => {
          if (prev === value) {
            clearInterval(timer);
            return prev;
          }
          return prev + step;
        });
      }, 20);
      return () => clearInterval(timer);
    }
  }, [value, display]);
  return <span>{display}</span>;
}

export default function ProjectDetail({
  projectId,
}: {
  projectId?: string | null;
}) {
  const [activeTab, setActiveTab] = useState("kanban");
  const {
    projects,
    tasks: allTasks,
    setTasks: setAllTasks,
    setProjects,
  } = useProjectContext();
  const currentProjectId = projectId || "prj-1";
  const currentProject = projects.find((p: any) => p.id === currentProjectId);

  // 2. Chỉ lọc ra các task thuộc về Dự án đang xem
  const tasks = allTasks.filter((t: any) => t.projectId === currentProjectId);

  // 3. Wrapper để setState chỉ cập nhật đúng task của dự án này vào kho chung
  const setTasks = (action: any) => {
    setAllTasks((prevAll: any[]) => {
      const currentProjectTasks = prevAll.filter(
        (t: any) => t.projectId === currentProjectId,
      );
      const newProjectTasks =
        typeof action === "function" ? action(currentProjectTasks) : action;
      const otherTasks = prevAll.filter(
        (t: any) => t.projectId !== currentProjectId,
      );
      return [...otherTasks, ...newProjectTasks];
    });
  };

  // 4. Đồng bộ % Hoàn thành vào ProjectDashboard
  useEffect(() => {
    const completed = tasks.filter(
      (t: any) => t.isDone && !t.isMilestone,
    ).length;
    const total = tasks.filter((t: any) => !t.isMilestone).length;

    setProjects((prevProjects: any[]) =>
      prevProjects.map((p: any) =>
        p.id === currentProjectId ? { ...p, tasks: { completed, total } } : p,
      ),
    );
  }, [tasks, currentProjectId, setProjects]);

  // Tính Progress hiển thị ở trên cùng bên trái
  const projectProgress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(
      (t: any) => t.isDone && !t.isMilestone,
    ).length;
    const total = tasks.filter((t: any) => !t.isMilestone).length;
    return total === 0 ? 0 : Math.round((completedTasks / total) * 100);
  }, [tasks]);
  
  // --- STATE: MICRO-INTERACTIONS & RECOVERY ---
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    onUndo?: () => void;
    timeoutId?: any;
  }>({ show: false, message: "" });
  const [confettiTask, setConfettiTask] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [quickAddCol, setQuickAddCol] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState("");
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [groupBy, setGroupBy] = useState<
    "None" | "assignee" | "priority" | "status"
  >("None");
  const [viewDensity, setViewDensity] = useState<"cozy" | "compact">("cozy");

  // --- UX: BẮT PHÍM TẮT (Ctrl + Enter) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        setIsTaskModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // --- LOGIC: BULK ACTIONS ---
  const handleBulkStatusChange = (newStatus: string) => {
    setTasks((prev: any[]) =>
      prev.map((t: any) =>
        selectedTasks.includes(t.id)
          ? { ...t, status: newStatus, isDone: newStatus === "done" }
          : t,
      ),
    );
    setSelectedTasks([]);
    showToast(`Đã cập nhật trạng thái cho ${selectedTasks.length} tasks!`);
  };

  // --- LOGIC: CONDITIONAL FORMATTING (MÀU HẠN CHÓT) ---
  const getDueDateStyle = (dueDate: string, isDone: boolean) => {
    if (
      isDone ||
      dueDate === "Chưa đặt" ||
      dueDate === "Hoàn thành" ||
      dueDate === "Hôm nay"
    )
      return "text-slate-600 dark:text-slate-400";
    const due = new Date(dueDate).getTime();
    const now = new Date().getTime();
    const diffDays = (due - now) / (1000 * 3600 * 24);
    if (diffDays < 0) return "text-[#E53E3E] dark:text-red-400 font-black"; // Quá hạn (Đỏ)
    if (diffDays <= 2) return "text-amber-500 dark:text-amber-400 font-black"; // Sắp hạn (Vàng)
    return "text-slate-600 dark:text-slate-400"; // Bình thường
  };

  // --- THÊM STATE & LOGIC CHO MODAL NEW TASK TỪ ĐÂY ---
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Bắt sự kiện click ra ngoài để đóng menu 3 chấm
  useEffect(() => {
    const closeMenu = () => setOpenActionMenuId(null);
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, []);
  const [newTaskForm, setNewTaskForm] = useState({
    title: "",
    assignee: "PA",
    priority: "Medium",
    dueDate: "",
    est: "0h",
    isMilestone: false,
  });

  const handleSaveTask = () => {
    if (!newTaskForm.title.trim()) {
      alert("Vui lòng nhập tên công việc!");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = newTaskForm.dueDate
      ? new Date(newTaskForm.dueDate)
      : new Date(today);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = Math.max(dueDate.getTime() - today.getTime(), 0);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let ganttStart = 0;
    let ganttDuration = diffDays || 1;

    if (newTaskForm.isMilestone) {
      ganttStart = Math.min(diffDays, 120);
      ganttDuration = 0;
    } else {
      ganttDuration = Math.min(ganttDuration, 120);
    }

    if (editingTaskId) {
      // Logic Cập nhật (Adjust)
      setTasks((prev: any[]) =>
        prev.map((t: any) => {
          if (t.id === editingTaskId) {
            return {
              ...t,
              title: newTaskForm.title,
              assignee: newTaskForm.assignee,
              priority: newTaskForm.priority,
              dueDate: newTaskForm.dueDate || "Chưa đặt",
              est: newTaskForm.est,
              startDay: ganttStart,
              durationDays: ganttDuration,
              isMilestone: newTaskForm.isMilestone,
            };
          }
          return t;
        }),
      );
      showToast(`Đã cập nhật task: ${newTaskForm.title}`);
    } else {
      // Logic Tạo mới (Create)
      const newTask = {
        id: `T-${Date.now()}`,
        title: newTaskForm.title,
        priority: newTaskForm.priority,
        subtasks: "0/0",
        dueDate: newTaskForm.dueDate || "Chưa đặt",
        assignee: newTaskForm.assignee,
        status: "todo",
        isDone: false,
        est: newTaskForm.est,
        act: "0h",
        startDay: ganttStart,
        durationDays: ganttDuration,
        baselineStart: ganttStart,
        baselineDuration: ganttDuration,
        isMilestone: newTaskForm.isMilestone,
        dependencies: [] as string[],
      };
      setTasks([...tasks, newTask]);
      showToast(`Đã thêm task: ${newTask.title}`);
    }

    setIsTaskModalOpen(false);
    setEditingTaskId(null);
    setNewTaskForm({
      title: "",
      assignee: "PA",
      priority: "Medium",
      dueDate: "",
      est: "0h",
      isMilestone: false,
    });
  };

  const [ganttView, setGanttView] = useState<"Day" | "Week" | "Month">("Day");
  const [resizing, setResizing] = useState<{
    taskId: string;
    startX: number;
    initialDuration: number;
  } | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);

  const isTaskLocked = (taskId: string) => {
    const task = tasks.find((t: any) => t.id === taskId);
    if (!task || !task.dependencies || task.dependencies.length === 0)
      return false;
    return task.dependencies.some((depId: string) => {
      const depTask = tasks.find((t: any) => t.id === depId);
      return depTask && !depTask.isDone;
    });
  };

  const showToast = (message: string, onUndo?: () => void) => {
    if (toast.timeoutId) clearTimeout(toast.timeoutId);
    const tid = setTimeout(() => setToast({ show: false, message: "" }), 5000); 
    setToast({ show: true, message, onUndo, timeoutId: tid });
  };

  // --- LOGIC GỠ LIÊN KẾT (UNLINK) ---
  const handleUnlink = (taskId: string) => {
    setTasks((prev: any[]) =>
      prev.map((t: any) => {
        if (t.id === taskId) {
          return { ...t, dependencies: [] };
        }
        return t;
      }),
    );
    showToast("Đã hủy liên kết (mở khóa) Task!");
  };

  const columns = [
    { id: "todo", title: "TO DO", color: "bg-slate-400 dark:bg-slate-500" },
    {
      id: "progress",
      title: "IN PROGRESS",
      color: "bg-[#FE9EC7] dark:bg-blue-500",
    },
    {
      id: "review",
      title: "IN REVIEW",
      color: "bg-amber-400 dark:bg-amber-500",
    },
    { id: "done", title: "DONE", color: "bg-emerald-500" },
  ];

  // --- LOGIC KANBAN: TICK HOÀN THÀNH KÈM UNDO & CONFETTI ---
  const handleQuickTick = (taskId: string) => {
    if (isTaskLocked(taskId)) {
      showToast(
        "🔒 Không thể hoàn thành. Task này đang bị khóa bởi Task phụ thuộc!",
      );
      return;
    }

    const taskBefore = tasks.find((t: any) => t.id === taskId);
    if (!taskBefore) return;

    const wasDone = taskBefore.isDone;
    const oldStatus = taskBefore.status;

    setTasks((prev: any[]) =>
      prev.map((t: any) => {
        if (t.id === taskId) {
          if (!wasDone) {
            const [completedSub, totalSub] = t.subtasks.split("/");
            const isAllSubtasksCompleted =
              totalSub && totalSub !== "0" && completedSub === totalSub;
            const isMajorTask =
              t.priority === "Urgent" || t.priority === "High";

            if (isMajorTask || isAllSubtasksCompleted) {
              setConfettiTask(taskId);
              setTimeout(() => setConfettiTask(null), 1500);
            }
          }
          return {
            ...t,
            status: wasDone ? "progress" : "done",
            isDone: !wasDone,
          };
        }
        return t;
      }),
    );
    // Chức năng Recovery: Undo
    showToast(
      wasDone
        ? `Đã bỏ hoàn thành Task [${taskBefore.title}]`
        : `🎉 Đã hoàn thành Task [${taskBefore.title}]!`,
      () => {
        setTasks((prev: any[]) =>
          prev.map((t: any) =>
            t.id === taskId ? { ...t, status: oldStatus, isDone: wasDone } : t,
          ),
        );
        setToast({ show: false, message: "" });
      },
    );
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  // --- LOGIC KANBAN: KÉO THẢ KÈM UNDO ---
  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    if (!draggedTaskId) return;

    if (isTaskLocked(draggedTaskId) && targetStatus !== "todo") {
      showToast("🔒 Task này đang bị khóa, không thể kéo đi!");
      setDraggedTaskId(null);
      return;
    }

    const taskBefore = tasks.find((t: any) => t.id === draggedTaskId);
    if (!taskBefore) return;
    const oldStatus = taskBefore.status;
    const oldIsDone = taskBefore.isDone;

    if (oldStatus === targetStatus) {
      setDraggedTaskId(null);
      return;
    }

    setTasks((prev: any[]) =>
      prev.map((t: any) => {
        if (t.id === draggedTaskId)
          return {
            ...t,
            status: targetStatus,
            isDone: targetStatus === "done",
          };
        return t;
      }),
    );

    let progChange = 0;
    if (targetStatus === "done" && !oldIsDone) progChange = 5;
    else if (oldStatus === "done" && targetStatus !== "done") progChange = -5;
    
    showToast(
      `Chuyển Task [${taskBefore.title}] sang ${columns.find((c: any) => c.id === targetStatus)?.title}`,
      () => {
        setTasks((prev: any[]) =>
          prev.map((t: any) =>
            t.id === draggedTaskId
              ? { ...t, status: oldStatus, isDone: oldIsDone }
              : t,
          ),
        );
        setToast({ show: false, message: "" });
      },
    );

    setDraggedTaskId(null);
  };

  const handleQuickAdd = (e: React.KeyboardEvent, status: string) => {
    if (e.key === "Enter" && quickAddTitle.trim() !== "") {
      const newTask = {
        id: `T-${Date.now()}`,
        title: quickAddTitle,
        priority: "Medium",
        subtasks: "0/0",
        dueDate: "Chưa đặt",
        assignee: "PA",
        status: status,
        isDone: status === "done",
        est: "0h",
        act: "0h",
        startDay: 0,
        durationDays: 2,
        baselineStart: 0,
        baselineDuration: 2,
        isMilestone: false,
        dependencies: [] as string[], 
      };
      setTasks([...tasks, newTask]);
      setQuickAddTitle("");
      setQuickAddCol(null);
    }
  };

  // --- LOGIC GANTT CHART ---
  const handlePointerDownResize = (e: React.PointerEvent, task: any) => {
    e.stopPropagation();
    setResizing({
      taskId: task.id,
      startX: e.clientX,
      initialDuration: task.durationDays,
    });
  };
  const handlePointerDownConnect = (e: React.PointerEvent, taskId: string) => {
    e.stopPropagation();
    setConnecting(taskId);
    showToast("Kéo thả vào một Task khác để tạo liên kết phụ thuộc");
  };
  const handlePointerMoveGantt = (e: React.PointerEvent) => {
    if (resizing) {
      const deltaX = e.clientX - resizing.startX;
      let dayWidthPx = ganttView === "Day" ? 40 : ganttView === "Week" ? 15 : 4;
      const addedDays = Math.round(deltaX / dayWidthPx);
      const newDuration = Math.max(1, resizing.initialDuration + addedDays);
      setTasks((prev: any[]) =>
        prev.map((t: any) =>
          t.id === resizing.taskId
            ? {
                ...t,
                durationDays: newDuration,
                dueDate: `Kéo thêm ${addedDays > 0 ? "+" + addedDays : addedDays} ngày`,
              }
            : t,
        ),
      );
    }
  };
  const handlePointerUpGantt = () => {
    if (resizing) {
      showToast("Đã tự động lưu Due Date mới vào Database!");
      setResizing(null);
    }
    if (connecting) setConnecting(null);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20";
      case "High":
        return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20";
      case "Medium":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20";
      case "Low":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20";
      default:
        return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700";
    }
  };

  return (
    <div className="relative min-h-full rounded-2xl overflow-hidden bg-[#FE9EC7]/10 dark:bg-slate-950 text-slate-800 dark:text-white flex flex-col font-sans transition-colors duration-500">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

      <div className="relative z-10 flex flex-col h-full space-y-6 p-6 overflow-y-auto">
        {/* --- HEADER & TABS --- */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col gap-4 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-white transition-colors">
                {currentProject?.title || "Chi tiết dự án"}
              </h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 transition-colors">
                  Tiến độ: <AnimatedNumber value={projectProgress} />%
                </span>
                <div className="w-48 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden transition-colors">
                  <div
                    className="h-full bg-[#FE9EC7] dark:bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${projectProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditingTaskId(null);
                  setNewTaskForm({
                    title: "",
                    assignee: "PA",
                    priority: "Medium",
                    dueDate: "",
                    est: "0h",
                    isMilestone: false,
                  });
                  setIsTaskModalOpen(true);
                }}
                className="px-4 py-2 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl hover:brightness-95 dark:hover:bg-blue-500 shadow-sm transition-all flex items-center gap-2"
              >
                <Plus size={16} /> New Task
              </button>
            </div>
          </div>

          <div className="flex gap-1 border-b border-pink-100 dark:border-slate-800 pb-0 overflow-x-auto transition-colors">
            <TabButton
              icon={<Layout size={16} />}
              label="Kanban Board"
              isActive={activeTab === "kanban"}
              onClick={() => setActiveTab("kanban")}
            />
            <TabButton
              icon={<BarChart2 size={16} />}
              label="Gantt Chart"
              isActive={activeTab === "gantt"}
              onClick={() => setActiveTab("gantt")}
            />
            <TabButton
              icon={<ListTodo size={16} />}
              label="Task List"
              isActive={activeTab === "list"}
              onClick={() => setActiveTab("list")}
            />
            <TabButton
              icon={<PieChart size={16} />}
              label="Reports"
              isActive={activeTab === "reports"}
              onClick={() => setActiveTab("reports")}
            />
          </div>
        </div>

        {/* --- TAB 1: KANBAN BOARD --- */}
        {activeTab === "kanban" && (
          <div className="flex-1 flex gap-6 overflow-x-auto pb-4 items-start custom-scrollbar">
            {columns.map((col: any) => {
              const colTasks = tasks.filter((t: any) => t.status === col.id);
              // Nét đứt khi đang kéo thả vào cột
              const isDragTarget =
                draggedTaskId &&
                tasks.find((t: any) => t.id === draggedTaskId)?.status !==
                  col.id;

              return (
                <div
                  key={col.id}
                  className="min-w-[300px] flex-1 flex flex-col gap-3"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, col.id)}
                >
                  <div className="flex items-center justify-between mb-1 px-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${col.color}`}
                      ></div>
                      <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors">
                        {col.title}
                      </h3>
                      <span className="text-xs bg-pink-100 dark:bg-slate-800 text-pink-700 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold transition-colors">
                        {colTasks.length}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`flex flex-col gap-3 min-h-[150px] bg-white/40 dark:bg-slate-900/40 rounded-2xl p-2 border-2 transition-all duration-300 ${isDragTarget ? "border-dashed border-[#e870a4] bg-pink-50/30 dark:border-blue-500/50 dark:bg-blue-900/10" : "border-transparent"}`}
                  >
                    {colTasks.map((task: any) => {
                      const locked = isTaskLocked(task.id);
                      const isDragging = draggedTaskId === task.id;

                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          className={`group relative bg-white dark:bg-slate-800/80 rounded-xl p-4 shadow-sm border transition-all duration-300 cursor-grab active:cursor-grabbing
                            ${isDragging ? "scale-105 rotate-2 shadow-2xl opacity-90 z-50 ring-2 ring-[#FE9EC7] dark:ring-blue-400 border-transparent" : "border-[#FE9EC7]/50 dark:border-slate-700 hover:shadow-md hover:border-pink-300 dark:hover:border-slate-500"} 
                            ${task.isDone ? "opacity-60 grayscale-[30%]" : ""} 
                            ${locked ? "bg-slate-50 dark:bg-slate-900/50" : ""}`}
                        >
                          {/* Pháo hoa Confetti */}
                          {confettiTask === task.id && (
                            <div className="absolute -top-4 -right-2 text-2xl animate-bounce z-50">
                              🎉✨
                            </div>
                          )}

                          {/* Action Buttons (Hover State) */}
                          <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0 z-20">
                            <button className="p-1.5 bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-blue-500 rounded-md shadow-sm border border-slate-200 dark:border-slate-600">
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteConfirm(task.id);
                              }}
                              className="p-1.5 bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-red-500 rounded-md shadow-sm border border-slate-200 dark:border-slate-600"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="flex justify-between items-start mb-2 pr-16 relative z-10">
                            <span
                              className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded border transition-colors ${getPriorityBadge(task.priority)}`}
                            >
                              {task.priority}
                            </span>
                            
                            {/* Hiển thị Nút Mở Khóa / Link */}
                            {task.dependencies && task.dependencies.length > 0 && (
                              <div className="flex flex-col items-end gap-1">
                                {locked ? (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleUnlink(task.id); }}
                                    className="flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-100 dark:bg-rose-500/20 dark:text-rose-400 px-2 py-1 rounded hover:bg-rose-200 dark:hover:bg-rose-500/30 transition-colors shadow-sm cursor-pointer"
                                    title="Click để hủy liên kết (Mở khóa)"
                                  >
                                    <Lock size={12} /> Bị khóa
                                  </button>
                                ) : (
                                  <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-400 px-2 py-1 rounded shadow-sm" title="Đã mở khóa">
                                    <Link2 size={12} /> Đã liên kết
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex gap-2.5 items-start">
                            <button
                              onClick={() => handleQuickTick(task.id)}
                              className={`mt-0.5 transition-colors duration-200 flex-shrink-0 ${locked ? "text-slate-200 dark:text-slate-700 cursor-not-allowed" : "text-slate-400 hover:text-emerald-500"}`}
                            >
                              {task.isDone ? (
                                <CheckCircle2
                                  size={18}
                                  className="text-emerald-500 transition-colors duration-200"
                                />
                              ) : (
                                <Circle
                                  size={18}
                                  className="transition-colors duration-200"
                                />
                              )}
                            </button>
                            <div className="flex-1">
                              {/* Gạch ngang mượt mà khi Done */}
                              <h4
                                className={`text-sm font-bold leading-snug transition-all duration-500 ${task.isDone ? "text-slate-400 dark:text-slate-500 line-through decoration-slate-400 opacity-60" : "text-slate-800 dark:text-white group-hover:text-[#e870a4] dark:group-hover:text-blue-400"} ${locked ? "text-slate-500 dark:text-slate-400" : ""}`}
                              >
                                {task.title}
                              </h4>
                              
                              {/* KHỐI HIỂN THỊ TASK PHỤ THUỘC (NỔI BẬT LÊN) */}
                              {locked && (
                                <div className="mt-2 mb-1 p-2 bg-rose-50 dark:bg-rose-500/10 rounded-lg border border-rose-100 dark:border-rose-500/20">
                                  <p className="text-[9px] uppercase font-bold text-rose-500 dark:text-rose-400 mb-1 flex items-center gap-1">
                                    <AlertTriangle size={10} /> Cần làm trước:
                                  </p>
                                  <ul className="text-xs font-medium text-slate-700 dark:text-slate-300 space-y-1">
                                    {task.dependencies.map((depId: string) => {
                                      const depTask = tasks.find((t: any) => t.id === depId);
                                      if (depTask && !depTask.isDone) {
                                        return (
                                          <li key={depId} className="flex items-start gap-1">
                                            <span className="mt-1.5 w-1 h-1 rounded-full bg-rose-400 shrink-0"></span>
                                            <span className="line-clamp-2 leading-tight">{depTask.title}</span>
                                          </li>
                                        );
                                      }
                                      return null;
                                    })}
                                  </ul>
                                </div>
                              )}

                              {!task.isMilestone && (
                                <div className="flex items-center gap-3 mt-1.5">
                                  <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium transition-colors">
                                    <ListTodo size={13} /> {task.subtasks}{" "}
                                    subtasks
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-between items-center mt-3 pt-3 border-t border-pink-50 dark:border-slate-700/50 transition-colors">
                            <div className="w-6 h-6 rounded-full bg-pink-200 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-[10px] text-pink-700 dark:text-slate-300 font-black shadow-sm transition-colors">
                              {task.isMilestone ? (
                                <Flag size={12} />
                              ) : (
                                task.assignee
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-bold flex items-center gap-1 transition-colors ${task.dueDate === "Hôm nay" && !task.isDone ? "text-rose-500 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`}
                            >
                              <Clock size={12} /> {task.dueDate}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {quickAddCol === col.id ? (
                      <div className="bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm border border-[#FE9EC7] dark:border-blue-500 transition-colors">
                        <input
                          type="text"
                          autoFocus
                          placeholder="Nhập tên Task & Enter..."
                          value={quickAddTitle}
                          onChange={(e) => setQuickAddTitle(e.target.value)}
                          onKeyDown={(e) => handleQuickAdd(e, col.id)}
                          className="w-full text-sm outline-none text-slate-800 dark:text-white bg-transparent"
                        />
                        <div className="flex justify-between mt-3 items-center">
                          <span className="text-[10px] font-bold text-slate-400">
                            Nhấn Enter để lưu
                          </span>
                          <button
                            onClick={() => setQuickAddCol(null)}
                            className="text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setQuickAddCol(col.id)}
                        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-bold p-3 hover:bg-white dark:hover:bg-slate-800/80 hover:text-[#e870a4] dark:hover:text-white rounded-xl transition-colors border border-transparent hover:border-[#FE9EC7]/50 dark:hover:border-slate-700"
                      >
                        <Plus size={16} /> Add Task
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- TAB 2: GANTT CHART VIEW --- */}
        {activeTab === "gantt" &&
          (() => {
            const ganttConfig = {
              Day: {
                headers: [
                  "Jul 26",
                  "Jul 27",
                  "Jul 28",
                  "Jul 29",
                  "Jul 30",
                  "Jul 31",
                  "Aug 01",
                  "Aug 02",
                  "Aug 03",
                ],
                totalDays: 9,
              },
              Week: {
                headers: ["Week 1", "Week 2", "Week 3", "Week 4"],
                totalDays: 28,
              },
              Month: {
                headers: ["July", "August", "September", "October"],
                totalDays: 120,
              },
            };
            const currentGantt = ganttConfig[ganttView];

            return (
              <div className="flex-1 bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-sm dark:shadow-none transition-colors">
                <div className="p-4 border-b border-pink-100 dark:border-slate-800 bg-pink-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row gap-4 justify-between items-center transition-colors">
                  <div className="flex items-center gap-4">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Calendar
                        size={18}
                        className="text-[#FE9EC7] dark:text-blue-500"
                      />{" "}
                      Project Timeline
                    </h3>
                    <div className="flex bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-700 rounded-lg p-1 shadow-sm">
                      {(["Day", "Week", "Month"] as const).map((view) => (
                        <button
                          key={view}
                          onClick={() => setGanttView(view)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                            ganttView === view
                              ? "bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white"
                              : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                          }`}
                        >
                          {view}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-[#FE9EC7] dark:bg-blue-500 rounded-sm"></div>{" "}
                      Task
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-rose-500 transform rotate-45"></div>{" "}
                      Milestone
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div>{" "}
                      Done
                    </span>
                  </div>
                </div>

                <div className="flex border-b border-pink-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 transition-colors">
                  <div className="w-1/3 p-4 border-r border-pink-100 dark:border-slate-800 flex items-center transition-colors">
                    Task Detail
                  </div>
                  <div className="w-2/3 flex">
                    {currentGantt.headers.map((header) => (
                      <div
                        key={header}
                        className="flex-1 p-3 border-r border-pink-50 dark:border-slate-800 text-center truncate transition-colors"
                      >
                        {header}
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="flex-1 overflow-y-auto custom-scrollbar relative touch-none select-none"
                  onPointerMove={handlePointerMoveGantt}
                  onPointerUp={handlePointerUpGantt}
                  onPointerLeave={handlePointerUpGantt}
                >
                  <div className="absolute inset-0 flex w-2/3 ml-[33.333333%] pointer-events-none">
                    {currentGantt.headers.map((_, idx) => (
                      <div
                        key={idx}
                        className="flex-1 border-r border-dashed border-pink-100 dark:border-slate-700/50 h-full transition-colors"
                      ></div>
                    ))}
                  </div>

                  {tasks.map((task: any) => {
                    const locked = isTaskLocked(task.id);
                    return (
                      <div
                        key={task.id}
                        className={`flex border-b border-pink-50 dark:border-slate-800/50 group transition-colors relative z-10 ${locked ? "bg-slate-50/50 dark:bg-slate-900/30" : "hover:bg-pink-50/50 dark:hover:bg-slate-800/30"}`}
                        onPointerUp={(e) => {
                          if (connecting && connecting !== task.id) {
                            e.stopPropagation();
                            setTasks((prev: any[]) =>
                              prev.map((t: any) => {
                                if (t.id === task.id) {
                                  const deps = t.dependencies || [];
                                  if (!deps.includes(connecting)) {
                                    showToast(
                                      `Đã nối: [${t.title}] phụ thuộc vào Task gốc`,
                                    );
                                    return {
                                      ...t,
                                      dependencies: [...deps, connecting],
                                    };
                                  }
                                }
                                return t;
                              }),
                            );
                            setConnecting(null);
                          }
                        }}
                      >
                        <div className="w-1/3 p-4 border-r border-pink-100 dark:border-slate-800 flex flex-col justify-center transition-colors">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0 transition-colors ${task.isMilestone ? "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400" : "bg-pink-100 dark:bg-slate-700 text-pink-700 dark:text-slate-300"}`}
                            >
                              {task.isMilestone ? (
                                <Flag size={10} />
                              ) : (
                                task.assignee
                              )}
                            </div>
                            <div className="overflow-hidden flex-1">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`text-sm font-bold truncate block transition-colors ${task.isDone ? "text-slate-400 dark:text-slate-500 line-through" : "text-slate-800 dark:text-white"} ${locked ? "text-slate-500 dark:text-slate-400" : ""}`}
                                >
                                  {task.title}
                                </span>
                                {locked && (
                                  <span
                                    className="flex-shrink-0 flex items-center cursor-pointer hover:scale-110 transition-transform"
                                    title="Bị khóa. Click để mở khóa"
                                    onPointerDown={(e) => { e.stopPropagation(); handleUnlink(task.id); }}
                                  >
                                    <Lock size={12} className="text-rose-400 hover:text-rose-500" />
                                  </span>
                                )}
                                {task.dependencies &&
                                  task.dependencies.length > 0 && !locked && (
                                    <span
                                      className="ml-auto flex-shrink-0 flex items-center"
                                      title="Có liên kết phụ thuộc"
                                    >
                                      <Link2
                                        size={12}
                                        className="text-indigo-400"
                                      />
                                    </span>
                                  )}
                              </div>
                              {!task.isMilestone && (
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                                  <Clock size={10} /> Due: {task.dueDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="w-2/3 flex relative p-3 items-center">
                          {task.isMilestone ? (
                            <div
                              className="absolute z-20 flex flex-col items-center group-hover:scale-110 transition-transform cursor-pointer"
                              style={{
                                left: `${(task.startDay / currentGantt.totalDays) * 100}%`,
                                transform: "translateX(-50%)",
                              }}
                              title={`Milestone: ${task.dueDate}`}
                            >
                              <div className="w-4 h-4 bg-rose-500 transform rotate-45 shadow-sm"></div>
                            </div>
                          ) : (
                            <div
                              className={`h-8 rounded-lg shadow-sm relative z-10 flex items-center px-3 transition-colors overflow-visible group/taskbar ${task.isDone ? "bg-emerald-500 text-white" : "bg-[#FE9EC7] dark:bg-blue-500 text-slate-900 dark:text-white"} ${locked ? "opacity-50" : ""}`}
                              style={{
                                marginLeft: `${(task.startDay / currentGantt.totalDays) * 100}%`,
                                width: `${(task.durationDays / currentGantt.totalDays) * 100}%`,
                                minWidth: "24px",
                              }}
                            >
                              <span className="text-xs font-bold truncate pr-4">
                                {task.title}
                              </span>
                              {!locked && (
                                <div
                                  className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#FE9EC7] dark:border-blue-500 rounded-full cursor-pointer opacity-0 group-hover/taskbar:opacity-100 z-40 hover:scale-125 transition-all shadow-sm touch-none"
                                  onPointerDown={(e) =>
                                    handlePointerDownConnect(e, task.id)
                                  }
                                  title="Kéo thả vào Task khác để tạo phụ thuộc"
                                ></div>
                              )}
                              {!locked && !task.isDone && (
                                <div
                                  className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize opacity-0 group-hover/taskbar:opacity-100 bg-black/10 dark:bg-white/20 z-30 rounded-r-lg touch-none"
                                  onPointerDown={(e) =>
                                    handlePointerDownResize(e, task)
                                  }
                                  title="Kéo để thay đổi thời lượng (Due Date)"
                                ></div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

        {/* --- TAB 3: TASK LIST VIEW LỖI LÕI (DENSITY & GROUPING) --- */}
        {activeTab === "list" &&
          (() => {
            const tdPad = viewDensity === "cozy" ? "p-4" : "px-4 py-2";

            // Logic Grouping
            const groupedTasks =
              groupBy === "None"
                ? { "Tất cả Tasks": tasks }
                : tasks.reduce(
                    (acc: any, task: any) => {
                      const key = task[groupBy as keyof typeof task] as string;
                      if (!acc[key]) acc[key] = [];
                      acc[key].push(task);
                      return acc;
                    },
                    {} as Record<string, typeof tasks>,
                  );

            return (
              <div className="flex-1 flex flex-col gap-4 animate-in fade-in duration-300">
                {/* Toolbar List View */}
                <div className="flex justify-between items-center bg-white/80 dark:bg-slate-900/60 p-3 rounded-xl border border-pink-100 dark:border-slate-800 shadow-sm transition-colors">
                  <div className="flex gap-4 items-center">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                      <ListFilter size={16} /> Group By:
                      <select
                        value={groupBy}
                        onChange={(e: any) => setGroupBy(e.target.value)}
                        className="bg-transparent dark:bg-slate-900 outline-none cursor-pointer hover:text-pink-600 dark:hover:text-blue-400"
                      >
                        <option
                          value="None"
                          className="bg-white dark:bg-slate-900"
                        >
                          None
                        </option>
                        <option
                          value="assignee"
                          className="bg-white dark:bg-slate-900"
                        >
                          Assignee
                        </option>
                        <option
                          value="priority"
                          className="bg-white dark:bg-slate-900"
                        >
                          Priority
                        </option>
                        <option
                          value="status"
                          className="bg-white dark:bg-slate-900"
                        >
                          Status
                        </option>
                      </select>
                    </div>
                  </div>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                    <button
                      onClick={() => setViewDensity("cozy")}
                      className={`p-1.5 rounded-md transition-colors ${viewDensity === "cozy" ? "bg-white shadow-sm dark:bg-slate-600 text-slate-800 dark:text-white" : "text-slate-400 hover:text-slate-600"}`}
                      title="Cozy View"
                    >
                      <Maximize2 size={14} />
                    </button>
                    <button
                      onClick={() => setViewDensity("compact")}
                      className={`p-1.5 rounded-md transition-colors ${viewDensity === "compact" ? "bg-white shadow-sm dark:bg-slate-600 text-slate-800 dark:text-white" : "text-slate-400 hover:text-slate-600"}`}
                      title="Compact View"
                    >
                      <Minimize2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Bảng Dữ liệu */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-none overflow-x-auto transition-colors">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-pink-50/50 dark:bg-slate-800/50 border-b border-pink-100 dark:border-slate-800 text-xs uppercase font-bold text-slate-500 dark:text-slate-400 transition-colors">
                        <th className={`${tdPad} w-10`}>
                          <button
                            onClick={() =>
                              setSelectedTasks(
                                selectedTasks.length === tasks.length
                                  ? []
                                  : tasks.map((t: any) => t.id),
                              )
                            }
                          >
                            <CheckSquare
                              size={16}
                              className={
                                selectedTasks.length === tasks.length
                                  ? "text-pink-500"
                                  : "text-slate-300"
                              }
                            />
                          </button>
                        </th>
                        <th className={tdPad}>Task Name</th>
                        <th className={tdPad}>Assignee</th>
                        <th className={tdPad}>Priority</th>
                        <th className={tdPad}>Due Date</th>
                        <th className={tdPad}>Est. Hrs</th>
                        <th className={tdPad}>Act. Hrs</th>
                        <th className={`${tdPad} w-10`}></th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-slate-700 dark:text-slate-300 divide-y divide-pink-50 dark:divide-slate-800/50 transition-colors">
                      {Object.entries(groupedTasks).map(
                        ([groupName, groupTasks]: any) => (
                          <React.Fragment key={groupName}>
                            {groupBy !== "None" && (
                              <tr className="bg-slate-50/50 dark:bg-slate-800/80">
                                <td
                                  colSpan={8}
                                  className="p-3 text-xs font-black uppercase text-pink-600 dark:text-blue-400"
                                >
                                  {groupName}
                                </td>
                              </tr>
                            )}
                            {groupTasks.map((task: any) => {
                              const locked = isTaskLocked(task.id);
                              const isSelected = selectedTasks.includes(
                                task.id,
                              );
                              return (
                                <tr
                                  key={task.id}
                                  onClick={() =>
                                    setSelectedTasks((prev) =>
                                      prev.includes(task.id)
                                        ? prev.filter((id) => id !== task.id)
                                        : [...prev, task.id],
                                    )
                                  }
                                  className={`transition-colors cursor-pointer ${isSelected ? "bg-pink-50 dark:bg-blue-900/20" : "hover:bg-white dark:hover:bg-slate-800/30"}`}
                                >
                                  <td
                                    className={tdPad}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      onClick={() =>
                                        setSelectedTasks((prev) =>
                                          prev.includes(task.id)
                                            ? prev.filter(
                                                (id) => id !== task.id,
                                              )
                                            : [...prev, task.id],
                                        )
                                      }
                                      className="text-slate-300 hover:text-pink-500 transition-colors"
                                    >
                                      {isSelected ? (
                                        <CheckSquare
                                          size={16}
                                          className="text-pink-500 dark:text-blue-400"
                                        />
                                      ) : (
                                        <Square size={16} />
                                      )}
                                    </button>
                                  </td>
                                  <td className={tdPad}>
                                    <div className="flex items-center gap-2">
                                      {task.isDone && (
                                        <CheckCircle2
                                          size={16}
                                          className="text-emerald-500 flex-shrink-0"
                                        />
                                      )}
                                      <span
                                        className={`font-bold transition-colors ${task.isDone ? "text-slate-400 dark:text-slate-500 line-through opacity-60" : "text-slate-800 dark:text-white"} ${locked ? "text-slate-500 dark:text-slate-400" : ""}`}
                                      >
                                        {task.title}
                                      </span>
                                      {locked && (
                                        <span 
                                          title="Bị khóa. Click để mở khóa"
                                          className="cursor-pointer hover:scale-110 transition-transform ml-1 inline-flex"
                                          onClick={(e) => { e.stopPropagation(); handleUnlink(task.id); }}
                                        >
                                          <Lock
                                            size={12}
                                            className="text-rose-400 hover:text-rose-500"
                                          />
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className={tdPad}>
                                    <div className="w-6 h-6 rounded-full bg-pink-100 dark:bg-slate-700 text-pink-700 dark:text-slate-300 flex items-center justify-center text-[10px] font-black transition-colors">
                                      {task.assignee}
                                    </div>
                                  </td>
                                  <td className={tdPad}>
                                    <span
                                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border transition-colors ${getPriorityBadge(task.priority)}`}
                                    >
                                      {task.priority}
                                    </span>
                                  </td>
                                  {/* Conditional Formatting Màu Sắc */}
                                  <td
                                    className={`${tdPad} ${getDueDateStyle(task.dueDate, task.isDone)}`}
                                  >
                                    {task.dueDate}
                                  </td>
                                  <td
                                    className={`${tdPad} text-slate-500 dark:text-slate-400 font-medium transition-colors`}
                                  >
                                    {task.est}
                                  </td>
                                  <td
                                    className={`${tdPad} font-black text-[#e870a4] dark:text-blue-400 transition-colors`}
                                  >
                                    {task.act}
                                  </td>
                                  <td
                                    className={`${tdPad} text-right relative`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenActionMenuId(
                                          openActionMenuId === task.id
                                            ? null
                                            : task.id,
                                        );
                                      }}
                                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1 rounded-md"
                                      title="Tùy chọn"
                                    >
                                      <MoreVertical size={16} />
                                    </button>

                                    {openActionMenuId === task.id && (
                                      <div className="absolute right-8 top-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1.5 w-32 z-50 animate-in fade-in zoom-in-95">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            // Filter ngày linh tinh để không bị lỗi date picker
                                            const parsedDate =
                                              [
                                                "Chưa đặt",
                                                "Hoàn thành",
                                                "Hôm nay",
                                              ].includes(task.dueDate) ||
                                              task.dueDate.includes("Kéo thêm")
                                                ? ""
                                                : task.dueDate;

                                            setNewTaskForm({
                                              title: task.title,
                                              assignee: task.assignee,
                                              priority: task.priority,
                                              dueDate: parsedDate,
                                              est: task.est,
                                              isMilestone: task.isMilestone,
                                            });
                                            setEditingTaskId(task.id);
                                            setIsTaskModalOpen(true);
                                            setOpenActionMenuId(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors"
                                        >
                                          <Edit2 size={14} /> Adjust
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setDeleteConfirm(task.id);
                                            setOpenActionMenuId(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                                        >
                                          <Trash2 size={14} /> Xóa
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </React.Fragment>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

        {/* --- TAB 4: REPORTS & ANALYTICS --- */}
        {activeTab === "reports" &&
          (() => {
            // Tính toán số liệu thực tế từ State tasks
            const totalRegularTasks = tasks.filter(
              (t: any) => !t.isMilestone,
            ).length;
            const completedTasks = tasks.filter(
              (t: any) => t.isDone && !t.isMilestone,
            ).length;
            const inProgressTasks = tasks.filter(
              (t: any) => t.status === "progress",
            ).length;
            const todoTasks = tasks.filter(
              (t: any) => t.status === "todo" || t.status === "review",
            ).length;

            const completionRate =
              totalRegularTasks > 0
                ? Math.round((completedTasks / totalRegularTasks) * 100)
                : 0;

            // Toán học cho SVG Circle
            const circumference = 2 * Math.PI * 20;
            const strokeDashoffset =
              circumference - (completionRate / 100) * circumference;

            // Mock Data cho Weekly Productivity
            const weeklyProductivity = [
              { day: "Mon", score: 65, status: "normal" },
              { day: "Tue", score: 85, status: "high" },
              { day: "Wed", score: 40, status: "low" },
              { day: "Thu", score: 95, status: "high" },
              { day: "Fri", score: 75, status: "normal" },
              { day: "Sat", score: 30, status: "low" },
              { day: "Sun", score: 10, status: "low" },
            ];

            return (
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-y-auto custom-scrollbar pb-6 p-2">
                {/* 1. TOP KPI CARDS */}
                {/* Task Completion Rate (Vòng tròn SVG) */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-500/10 dark:hover:shadow-blue-500/10 group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider group-hover:text-emerald-500 transition-colors">
                      Completion Rate
                    </span>
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg group-hover:scale-110 transition-transform">
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative w-14 h-14">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r="20"
                          stroke="currentColor"
                          strokeWidth="5"
                          fill="none"
                          className="text-slate-100 dark:text-slate-800"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="20"
                          stroke="currentColor"
                          strokeWidth="5"
                          fill="none"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          className="text-emerald-500 transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center text-sm font-black text-slate-800 dark:text-white">
                        {completionRate}%
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white">
                        {completedTasks}
                        <span className="text-sm text-slate-400">
                          /{totalRegularTasks}
                        </span>
                      </h3>
                      <p className="text-[10px] font-bold text-slate-500">
                        Tasks Completed
                      </p>
                    </div>
                  </div>
                </div>

                {/* On-time Completion Rate */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/10 group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider group-hover:text-blue-500 transition-colors">
                      On-time Delivery
                    </span>
                    <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-lg group-hover:scale-110 transition-transform">
                      <Clock
                        size={16}
                        className="text-blue-600 dark:text-blue-400"
                      />
                    </div>
                  </div>
                  <div className="flex items-end gap-2">
                    <h3 className="text-4xl font-black text-slate-800 dark:text-white transition-colors">
                      92<span className="text-xl text-slate-400">%</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
                    <p className="text-[10px] font-bold text-emerald-500">
                      +5% so với dự án trước
                    </p>
                  </div>
                </div>

                {/* Productivity Score */}
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-indigo-900/40 dark:to-purple-900/40 border border-[#FE9EC7] dark:border-indigo-500/50 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-500/20 group relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-24 h-24 bg-pink-200/50 dark:bg-indigo-500/20 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <span className="text-xs font-bold text-pink-600 dark:text-indigo-300 uppercase tracking-wider">
                      Productivity Score
                    </span>
                    <div className="p-2 bg-white/60 dark:bg-indigo-500/40 rounded-lg group-hover:rotate-12 transition-transform">
                      <Activity
                        size={16}
                        className="text-pink-700 dark:text-indigo-200"
                      />
                    </div>
                  </div>
                  <div className="flex items-end gap-2 relative z-10">
                    <h3 className="text-4xl font-black text-pink-700 dark:text-white transition-colors">
                      8.5
                      <span className="text-xl text-pink-400 dark:text-indigo-300">
                        /10
                      </span>
                    </h3>
                  </div>
                  <p className="text-[10px] font-bold text-pink-600 dark:text-indigo-300 mt-2 relative z-10">
                    🚀 Hiệu suất đang ở mức Tuyệt vời
                  </p>
                </div>

                {/* Task Distribution (Thanh phân bổ trạng thái) */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-none flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider group-hover:text-amber-500 transition-colors">
                      Task Distribution
                    </span>
                    <div className="p-2 bg-amber-100 dark:bg-amber-500/20 rounded-lg group-hover:scale-110 transition-transform">
                      <PieChart
                        size={16}
                        className="text-amber-600 dark:text-amber-400"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-bold mb-1.5 text-slate-500">
                      <span>To do ({todoTasks})</span>
                      <span>Prog ({inProgressTasks})</span>
                      <span>Done ({completedTasks})</span>
                    </div>
                    {/* Phân bổ tỷ lệ thanh ngang */}
                    <div className="flex w-full h-3 rounded-full overflow-hidden shadow-inner">
                      <div
                        style={{
                          width: `${(todoTasks / totalRegularTasks) * 100}%`,
                        }}
                        className="bg-slate-200 dark:bg-slate-700 hover:brightness-110 transition-all"
                      ></div>
                      <div
                        style={{
                          width: `${(inProgressTasks / totalRegularTasks) * 100}%`,
                        }}
                        className="bg-[#FE9EC7] dark:bg-blue-500 hover:brightness-110 transition-all"
                      ></div>
                      <div
                        style={{
                          width: `${(completedTasks / totalRegularTasks) * 100}%`,
                        }}
                        className="bg-emerald-500 hover:brightness-110 transition-all"
                      ></div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-3 text-right">
                      {totalRegularTasks} Tổng Tasks
                    </p>
                  </div>
                </div>

                {/* 2. CHARTS SECTION */}
                {/* Weekly Productivity (Biểu đồ Cột Sinh động) */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-none lg:col-span-2 flex flex-col transition-colors group">
                  <div className="flex justify-between items-center mb-6 border-b border-pink-100 dark:border-slate-800 pb-3 transition-colors">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
                      <TrendingUp
                        size={16}
                        className="text-[#FE9EC7] dark:text-blue-500"
                      />{" "}
                      Weekly Productivity
                    </h3>
                    <span className="text-xs font-bold px-3 py-1 bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-slate-300 rounded-full">
                      Tuần này
                    </span>
                  </div>

                  <div className="relative flex-1 flex items-end justify-between gap-2 pt-8 px-4 mt-2 ml-4">
                    {/* Lưới tọa độ (Grid Lines) */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6">
                      {[100, 75, 50, 25, 0].map((val) => (
                        <div
                          key={val}
                          className="w-full border-t border-dashed border-pink-100 dark:border-slate-700/50 flex items-center z-0"
                        >
                          <span className="absolute -left-7 text-[9px] text-slate-400 font-bold -mt-3 w-6 text-right">
                            {val}%
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Các Cột Dữ Liệu (Bars) */}
                    {weeklyProductivity.map((day, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center gap-2 w-full group/bar relative z-10 h-full justify-end"
                      >
                        {/* Tooltip ẩn, hiện khi Hover */}
                        <div className="absolute -top-8 bg-slate-800 dark:bg-white text-white dark:text-slate-800 text-[10px] font-black px-2 py-1 rounded-md opacity-0 group-hover/bar:opacity-100 group-hover/bar:-translate-y-1 transition-all whitespace-nowrap shadow-xl pointer-events-none">
                          {day.score}%{/* Mũi tên trỏ xuống của Tooltip */}
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 dark:bg-white transform rotate-45"></div>
                        </div>
                        <div className="w-full max-w-[2.5rem] bg-pink-50/50 dark:bg-slate-800/40 rounded-t-lg h-full relative flex items-end transition-colors overflow-hidden">
                          <div
                            className={`w-full rounded-t-lg transition-all duration-1000 ease-out group-hover/bar:brightness-110 shadow-[inset_0_-4px_10px_rgba(0,0,0,0.1)] ${
                              day.status === "high"
                                ? "bg-gradient-to-t from-emerald-500 to-emerald-300"
                                : day.status === "low"
                                  ? "bg-gradient-to-t from-amber-500 to-orange-300"
                                  : "bg-gradient-to-t from-[#FE9EC7] to-pink-300 dark:from-blue-600 dark:to-cyan-400"
                            }`}
                            style={{ height: `${day.score}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          {day.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Team Workload */}
                <div className="bg-white/80 dark:bg-slate-900/60 border border-[#FE9EC7]/50 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-none lg:col-span-2 flex flex-col transition-colors">
                  <div className="flex justify-between items-center mb-6 border-b border-pink-100 dark:border-slate-800 pb-3 transition-colors">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-colors">
                      <Users
                        size={16}
                        className="text-[#FE9EC7] dark:text-blue-500"
                      />{" "}
                      Team Workload
                    </h3>
                    <button className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500 hover:text-[#e870a4] dark:hover:text-blue-400 font-bold transition-colors bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
                      <Download size={14} /> Export
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col justify-center space-y-6">
                    {/* Thành viên 1: PA */}
                    <div className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-pink-100 dark:bg-slate-700 text-pink-700 dark:text-slate-300 flex items-center justify-center text-[10px] font-black shadow-sm transition-transform group-hover:scale-110">
                            PA
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Phương Anh
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                            10h / 40h
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner transition-colors">
                        <div
                          className="h-full bg-gradient-to-r from-[#FE9EC7] to-pink-400 dark:from-blue-600 dark:to-cyan-400 rounded-full transition-all duration-1000"
                          style={{ width: "25%" }}
                        ></div>
                      </div>
                    </div>

                    {/* Thành viên 2: T2 (Bị quá tải - Hiệu ứng Pulse cảnh báo) */}
                    <div className="group">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-[10px] font-black shadow-sm transition-transform group-hover:scale-110">
                            T2
                          </div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Thành viên 2
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-black text-white bg-rose-500 px-2 py-0.5 rounded-md shadow-sm shadow-rose-500/30 animate-pulse">
                            45h / 40h (Overload)
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-visible relative transition-colors shadow-inner">
                        <div
                          className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-rose-400 to-rose-600 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                          style={{ width: "100%" }}
                        ></div>
                      </div>
                    </div>

                    {/* Dòng tóm tắt */}
                    <div className="pt-2">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 bg-rose-50 dark:bg-rose-500/10 p-2.5 rounded-lg border border-rose-100 dark:border-rose-500/20">
                        <AlertTriangle size={14} className="text-rose-500" />
                        <span className="font-medium">
                          Cảnh báo: Thành viên T2 đang bị quá tải công việc, hãy
                          cân nhắc phân bổ lại Task trên Kanban Board.
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
      </div>

      {/* --- MODAL NEW TASK --- */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg border border-[#FE9EC7]/50 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="flex justify-between items-center p-6 border-b border-pink-100 dark:border-slate-800 transition-colors">
              <h2 className="text-xl font-black text-slate-800 dark:text-white transition-colors">
                {editingTaskId ? "Chỉnh sửa công việc" : "Thêm công việc mới"}
              </h2>
              <button
                onClick={() => setIsTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 bg-pink-50 dark:bg-slate-800 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div>
                <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
                  Tên công việc *
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Thiết kế API..."
                  value={newTaskForm.title}
                  onChange={(e) =>
                    setNewTaskForm({ ...newTaskForm, title: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
                    Người phụ trách
                  </label>
                  <input
                    type="text"
                    value={newTaskForm.assignee}
                    onChange={(e) =>
                      setNewTaskForm({
                        ...newTaskForm,
                        assignee: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
                    Độ ưu tiên
                  </label>
                  <select
                    value={newTaskForm.priority}
                    onChange={(e) =>
                      setNewTaskForm({
                        ...newTaskForm,
                        priority: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
                    Hạn chót (Due Date)
                  </label>
                  <input
                    type="date"
                    value={newTaskForm.dueDate}
                    onChange={(e) =>
                      setNewTaskForm({
                        ...newTaskForm,
                        dueDate: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">
                    Thời gian ước tính (Est)
                  </label>
                  <input
                    type="text"
                    placeholder="VD: 4h"
                    value={newTaskForm.est}
                    onChange={(e) =>
                      setNewTaskForm({ ...newTaskForm, est: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-pink-50 dark:bg-slate-950 border border-pink-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-pink-500 dark:focus:border-blue-500 text-slate-800 dark:text-white transition-colors"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-pink-100 dark:border-slate-800 bg-pink-50/50 dark:bg-slate-900 transition-colors">
              <button
                onClick={() => {
                  setIsTaskModalOpen(false);
                  setEditingTaskId(null);
                  setNewTaskForm({
                    title: "",
                    assignee: "PA",
                    priority: "Medium",
                    dueDate: "",
                    est: "0h",
                    isMilestone: false,
                  });
                }}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveTask}
                className="px-6 py-2.5 bg-[#FE9EC7] dark:bg-blue-600 text-slate-900 dark:text-white text-sm font-bold rounded-xl hover:brightness-95 dark:hover:bg-blue-500 transition-colors shadow-sm"
              >
                {editingTaskId ? "Lưu thay đổi" : "Tạo Task Mới"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- FLOATING TOOLBAR CHO BULK ACTIONS --- */}
      {selectedTasks.length > 0 && activeTab === "list" && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-10 z-[70] border border-slate-700">
          <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold text-white shadow-inner">
            {selectedTasks.length} selected
          </span>
          <div className="h-6 w-px bg-white/20"></div>
          <button
            onClick={() => handleBulkStatusChange("done")}
            className="text-sm font-bold hover:text-emerald-400 transition-colors flex items-center gap-1"
          >
            <CheckCircle2 size={14} /> Xong
          </button>
          <button
            onClick={() => handleBulkStatusChange("todo")}
            className="text-sm font-bold hover:text-blue-400 transition-colors flex items-center gap-1"
          >
            <Circle size={14} /> Hủy xong
          </button>
          <button
            onClick={() => setDeleteConfirm("bulk")}
            className="text-sm font-bold text-red-400 hover:text-red-300 transition-colors flex items-center gap-1"
          >
            <Trash2 size={14} /> Xóa
          </button>
          <div className="h-6 w-px bg-white/20"></div>
          <button
            onClick={() => setSelectedTasks([])}
            className="p-1 hover:bg-white/10 rounded transition-colors"
            title="Bỏ chọn"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* --- TOAST NOTIFICATION VỚI NÚT UNDO --- */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 bg-slate-800 dark:bg-slate-800 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-5 fade-in duration-300 z-50 border border-slate-700">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 rounded-full p-1">
              <CheckCircle2 size={16} className="text-white" />
            </div>
            <span className="text-sm font-bold">{toast.message}</span>
          </div>
          {toast.onUndo && (
            <button
              onClick={() => {
                if (toast.onUndo) toast.onUndo();
              }}
              className="flex items-center gap-1 text-xs font-black text-amber-400 hover:text-amber-300 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors border border-amber-400/20"
            >
              <Undo2 size={14} /> Hoàn tác
            </button>
          )}
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="text-red-500" /> Xác nhận xóa
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Bạn có chắc chắn muốn xóa Task này không? Hành động này không thể
              hoàn tác.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  setTasks((prev: any[]) => prev.filter((t: any) => t.id !== deleteConfirm));
                  setDeleteConfirm(null);
                  showToast("Đã xóa Task thành công!");
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-[#E53E3E] hover:bg-red-600 rounded-xl shadow-lg shadow-red-500/30 transition-colors"
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({ icon, label, isActive, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${isActive ? "text-[#e870a4] border-[#e870a4] dark:text-blue-400 dark:border-blue-500 bg-[#FE9EC7]/10 dark:bg-blue-500/10 rounded-t-xl" : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800 rounded-t-xl"}`}
    >
      {icon} {label}
    </button>
  );
}