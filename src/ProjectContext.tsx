import React, { createContext, useContext, useState, useEffect } from 'react';

const ProjectContext = createContext<any>(null);

export const useProjectContext = () => useContext(ProjectContext);

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
  // 1. Dữ liệu mảng Projects với số lượng task được cập nhật khớp với dữ liệu bên dưới
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('lifeos_projects');
    return saved ? JSON.parse(saved) : [
      { 
        id: 'prj-1', title: 'SakBih Exchange', description: 'Xây dựng nền tảng sàn giao dịch tập trung (CEX) với cơ chế khớp lệnh nhanh.', 
        startDate: '2026-07-01', endDate: '2026-07-28', tag: 'CEX Platform', priority: 'Urgent', status: 'Active', 
        progress: 37, daysLeft: 2, members: ['PA', 'T2', 'M1', 'K9'], tasks: { completed: 3, total: 8 } 
      },
      { 
        id: 'prj-2', title: 'SmartRoute Optimizer', description: 'Ứng dụng thuật toán AI để tối ưu hóa tuyến đường logistics.', 
        startDate: '2026-07-15', endDate: '2026-08-07', tag: 'Data Analysis', priority: 'High', status: 'Active', 
        progress: 20, daysLeft: 12, members: ['PA', 'L4'], tasks: { completed: 1, total: 5 } 
      },
      { 
        id: 'prj-3', title: 'Professional Portfolio', description: 'Trang web cá nhân hiển thị kỹ năng lập trình và các dự án đã thực hiện.', 
        startDate: '2026-06-01', endDate: '2026-06-30', tag: 'Frontend', priority: 'Medium', status: 'Completed', 
        progress: 80, daysLeft: 0, members: ['PA'], tasks: { completed: 4, total: 5 } 
      },
      { 
        id: 'prj-4', title: 'Database Query Optimization', description: 'Phân tích và khắc phục lỗi Query N+1 trong hệ thống backend cũ.', 
        startDate: '2026-08-01', endDate: '2026-08-13', tag: 'Backend', priority: 'Low', status: 'On Hold', 
        progress: 20, daysLeft: 18, members: ['PA', 'H2', 'N5'], tasks: { completed: 1, total: 5 } 
      }
    ];
  });

  // 2. Dữ liệu mảng Tasks chi tiết cho từng dự án
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('lifeos_tasks');
    return saved ? JSON.parse(saved) : [
      // ===============================================================
      // TASKS: DỰ ÁN 1 - SakBih Exchange (prj-1)
      // ===============================================================
      { id: "T-1", title: "Thiết kế Database CEX", priority: "Urgent", subtasks: "2/5", dueDate: "2026-07-28", assignee: "PA", status: "progress", isDone: false, est: "4h", act: "2h", startDay: 0, durationDays: 3, baselineStart: 0, baselineDuration: 3, isMilestone: false, dependencies: [], projectId: 'prj-1' },
      { id: "T-2", title: "Viết API Xử lý giao dịch", priority: "High", subtasks: "1/3", dueDate: "2026-07-31", assignee: "PA", status: "todo", isDone: false, est: "6h", act: "0h", startDay: 4, durationDays: 4, baselineStart: 3, baselineDuration: 4, isMilestone: false, dependencies: ["T-1"], projectId: 'prj-1' },
      { id: "T-3", title: "Thiết lập Server Backend", priority: "Medium", subtasks: "4/4", dueDate: "Hoàn thành", assignee: "T2", status: "done", isDone: true, est: "8h", act: "8h", startDay: 1, durationDays: 2, baselineStart: 1, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-1' },
      { id: "T-4", title: "Khởi tạo Repository", priority: "Low", subtasks: "1/1", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "1h", act: "1h", startDay: 0, durationDays: 1, baselineStart: 0, baselineDuration: 1, isMilestone: false, dependencies: [], projectId: 'prj-1' },
      { id: "T-5", title: "Giai đoạn Alpha Test", priority: "Urgent", subtasks: "0/0", dueDate: "2026-08-01", assignee: "Team", status: "todo", isDone: false, est: "0h", act: "0h", startDay: 8, durationDays: 0, baselineStart: 7, baselineDuration: 0, isMilestone: true, dependencies: [], projectId: 'prj-1' },
      { id: "T-11", title: "Tích hợp WebSocket cho orderbook", priority: "High", subtasks: "2/4", dueDate: "2026-07-29", assignee: "M1", status: "progress", isDone: false, est: "10h", act: "5h", startDay: 2, durationDays: 3, baselineStart: 2, baselineDuration: 3, isMilestone: false, dependencies: [], projectId: 'prj-1' },
      { id: "T-12", title: "Phát triển module KYC", priority: "Medium", subtasks: "3/3", dueDate: "2026-07-30", assignee: "K9", status: "review", isDone: false, est: "6h", act: "6h", startDay: 3, durationDays: 2, baselineStart: 3, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-1' },
      { id: "T-13", title: "Kiểm thử Matching Engine", priority: "Urgent", subtasks: "5/5", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "12h", act: "14h", startDay: 0, durationDays: 2, baselineStart: 0, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-1' },

      // ===============================================================
      // TASKS: DỰ ÁN 2 - SmartRoute Optimizer (prj-2)
      // ===============================================================
      { id: "T-6", title: "Phân tích kiến trúc Ant Colony Optimization (ACO)", priority: "High", subtasks: "1/3", dueDate: "2026-08-05", assignee: "PA", status: "progress", isDone: false, est: "5h", act: "2h", startDay: 0, durationDays: 3, baselineStart: 0, baselineDuration: 3, isMilestone: false, dependencies: [], projectId: 'prj-2' },
      { id: "T-7", title: "Xây dựng web interface với Python", priority: "Urgent", subtasks: "0/4", dueDate: "2026-08-07", assignee: "L4", status: "todo", isDone: false, est: "12h", act: "0h", startDay: 3, durationDays: 5, baselineStart: 3, baselineDuration: 5, isMilestone: false, dependencies: ["T-6"], projectId: 'prj-2' },
      { id: "T-14", title: "Tiền xử lý dữ liệu tọa độ GPS", priority: "Medium", subtasks: "2/2", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "4h", act: "3h", startDay: 0, durationDays: 2, baselineStart: 0, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-2' },
      { id: "T-15", title: "Đánh giá hiệu năng thuật toán ACO", priority: "High", subtasks: "1/2", dueDate: "2026-08-06", assignee: "L4", status: "review", isDone: false, est: "6h", act: "5h", startDay: 2, durationDays: 4, baselineStart: 2, baselineDuration: 4, isMilestone: false, dependencies: ["T-14"], projectId: 'prj-2' },
      { id: "T-16", title: "Trực quan hóa bản đồ trên web", priority: "Low", subtasks: "0/5", dueDate: "2026-08-08", assignee: "PA", status: "todo", isDone: false, est: "8h", act: "0h", startDay: 4, durationDays: 3, baselineStart: 4, baselineDuration: 3, isMilestone: false, dependencies: ["T-7"], projectId: 'prj-2' },

      // ===============================================================
      // TASKS: DỰ ÁN 3 - Professional Portfolio (prj-3)
      // ===============================================================
      { id: "T-8", title: "Thiết kế Layout với Tailwind CSS", priority: "Medium", subtasks: "2/2", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "4h", act: "4h", startDay: 0, durationDays: 2, baselineStart: 0, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-3' },
      { id: "T-9", title: "Render mục GPA 3.7 UET", priority: "Low", subtasks: "1/1", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "1h", act: "1h", startDay: 2, durationDays: 1, baselineStart: 2, baselineDuration: 1, isMilestone: false, dependencies: ["T-8"], projectId: 'prj-3' },
      { id: "T-17", title: "Thêm section Giải thưởng Toán học", priority: "Medium", subtasks: "2/2", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "2h", act: "2h", startDay: 1, durationDays: 1, baselineStart: 1, baselineDuration: 1, isMilestone: false, dependencies: [], projectId: 'prj-3' },
      { id: "T-18", title: "Tối ưu responsive cho di động", priority: "High", subtasks: "3/3", dueDate: "Hoàn thành", assignee: "PA", status: "done", isDone: true, est: "5h", act: "6h", startDay: 2, durationDays: 2, baselineStart: 2, baselineDuration: 2, isMilestone: false, dependencies: ["T-8"], projectId: 'prj-3' },
      { id: "T-19", title: "Deploy dự án lên Vercel", priority: "Urgent", subtasks: "1/2", dueDate: "2026-06-30", assignee: "PA", status: "progress", isDone: false, est: "2h", act: "1h", startDay: 4, durationDays: 1, baselineStart: 4, baselineDuration: 1, isMilestone: false, dependencies: ["T-18"], projectId: 'prj-3' },

      // ===============================================================
      // TASKS: DỰ ÁN 4 - Database Query Optimization (prj-4)
      // ===============================================================
      { id: "T-10", title: "Tạo demo visualize lỗi N+1", priority: "High", subtasks: "0/3", dueDate: "2026-08-10", assignee: "PA", status: "todo", isDone: false, est: "3h", act: "0h", startDay: 0, durationDays: 4, baselineStart: 0, baselineDuration: 4, isMilestone: false, dependencies: [], projectId: 'prj-4' },
      { id: "T-20", title: "Phân tích log và query profile hiện tại", priority: "High", subtasks: "3/3", dueDate: "Hoàn thành", assignee: "N5", status: "done", isDone: true, est: "4h", act: "5h", startDay: 0, durationDays: 2, baselineStart: 0, baselineDuration: 2, isMilestone: false, dependencies: [], projectId: 'prj-4' },
      { id: "T-21", title: "Thay thế truy vấn lặp bằng Eager Loading", priority: "Urgent", subtasks: "2/4", dueDate: "2026-08-11", assignee: "H2", status: "progress", isDone: false, est: "8h", act: "4h", startDay: 2, durationDays: 3, baselineStart: 2, baselineDuration: 3, isMilestone: false, dependencies: ["T-20"], projectId: 'prj-4' },
      { id: "T-22", title: "Viết Unit Test cho Service mới", priority: "Medium", subtasks: "0/2", dueDate: "2026-08-12", assignee: "PA", status: "todo", isDone: false, est: "4h", act: "0h", startDay: 4, durationDays: 2, baselineStart: 4, baselineDuration: 2, isMilestone: false, dependencies: ["T-21"], projectId: 'prj-4' },
      { id: "T-23", title: "Đo lường thời gian response sau tối ưu", priority: "Low", subtasks: "0/2", dueDate: "2026-08-13", assignee: "PA", status: "todo", isDone: false, est: "2h", act: "0h", startDay: 5, durationDays: 1, baselineStart: 5, baselineDuration: 1, isMilestone: false, dependencies: ["T-22"], projectId: 'prj-4' }
    ];
  });

  // 3. Tự động lưu dữ liệu xuống LocalStorage mỗi khi State thay đổi
  useEffect(() => {
    localStorage.setItem('lifeos_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('lifeos_tasks', JSON.stringify(tasks));
  }, [tasks]);

  return (
    <ProjectContext.Provider value={{ projects, setProjects, tasks, setTasks }}>
      {children}
    </ProjectContext.Provider>
  );
};