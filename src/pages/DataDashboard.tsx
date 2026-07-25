import React from 'react';

// Bắt buộc phải có chữ "export default" ở đầu dòng này
export default function DataDashboard() {
  return (
    <div className="flex items-center justify-center h-full bg-white/50 rounded-2xl border border-slate-200 border-dashed">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800">Trung tâm dữ liệu (Data Dashboard)</h2>
        <p className="text-slate-500 mt-2">Nơi tổng hợp KPI từ học tập, công việc và phát triển bản thân.</p>
      </div>
    </div>
  );
}