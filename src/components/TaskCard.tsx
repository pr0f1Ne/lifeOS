import React from 'react';
import { MoreVertical, CheckCircle2 } from 'lucide-react';

interface TaskProps {
  title: string;
  subtasks: string;
  dueDate: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  status: 'todo' | 'progress' | 'review' | 'done';
}

export default function TaskCard({ title, subtasks, dueDate, priority, status }: TaskProps) {
  // Logic lấy màu Priority dựa trên props
  const getPriorityColors = () => {
    switch (priority) {
      case 'Urgent': return 'text-priority-urgentText bg-priority-urgentBg';
      case 'High': return 'text-priority-highText bg-priority-highBg';
      case 'Medium': return 'text-priority-mediumText bg-priority-mediumBg';
      case 'Low': return 'text-priority-lowText bg-priority-lowBg';
      default: return '';
    }
  };

  // Logic lấy màu Status gạch dọc bên trái thẻ
  const getStatusBorder = () => {
    switch (status) {
      case 'todo': return 'border-l-status-todo';
      case 'progress': return 'border-l-status-progress';
      case 'review': return 'border-l-status-review';
      case 'done': return 'border-l-status-done';
      default: return 'border-l-transparent';
    }
  };

  return (
    <div className={`bg-bg-card rounded-lg p-4 shadow-sm border border-slate-200 border-l-4 ${getStatusBorder()} hover:shadow-md transition-shadow cursor-pointer flex flex-col gap-3 group`}>
      {/* Header: Priority Badge + Options */}
      <div className="flex justify-between items-center">
        <span className={`text-subtext px-2 py-1 rounded-md ${getPriorityColors()}`}>
          {priority}
        </span>
        <button className="text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Body: Task Title */}
      <div className="flex gap-2 items-start">
        <button className="mt-0.5 text-slate-300 hover:text-status-done transition-colors">
          <CheckCircle2 size={18} />
        </button>
        <div>
          <h4 className="text-body-text font-semibold text-slate-700">{title}</h4>
          <p className="text-subtext text-slate-500 mt-1">{subtasks} subtasks</p>
        </div>
      </div>

      {/* Footer: Due Date + Avatar */}
      <div className="flex justify-between items-center mt-1 pt-3 border-t border-slate-100">
        <div className="flex -space-x-2">
          {/* Avatar giả lập */}
          <div className="w-6 h-6 rounded-full bg-primary border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">PA</div>
        </div>
        <span className="text-subtext text-slate-500 font-medium">Hạn: {dueDate}</span>
      </div>
    </div>
  );
}