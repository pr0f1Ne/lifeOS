import { useState } from 'react';
import Layout from './components/Layout';
import DataDashboard from './pages/DataDashboard';
import StudyDashboard from './pages/StudyDashboard';
import Login from './pages/Login';
import ProjectDashboard from './pages/ProjectDashboard';
import ProjectDetail from './pages/ProjectDetail';
import PersonalDashboard from './pages/PersonalDashboard';
import { ProjectProvider } from './ProjectContext';
import EditProfile from './pages/EditProfile';

export default function App() {
  // 1. Trạng thái kiểm tra đăng nhập (Mặc định chưa đăng nhập)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // 2. Trạng thái điều hướng menu
  const [currentMenu, setCurrentMenu] = useState('study');
  
  // 3. Trạng thái lưu ID của Project khi click vào xem chi tiết
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // MÀN HÌNH 1: NẾU CHƯA ĐĂNG NHẬP -> HIỂN THỊ TRANG LOGIN
  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // MÀN HÌNH 2: NẾU ĐÃ ĐĂNG NHẬP -> HIỂN THỊ HỆ THỐNG LIFEOS
  return (
    // Bọc ProjectProvider ở ngoài cùng để dữ liệu thông suốt toàn app
    <ProjectProvider>
      <Layout activeMenu={currentMenu} onMenuClick={setCurrentMenu}>
        
        {/* Module Home (Data Dashboard) - ĐÃ ĐƯỢC THÊM VÀO */}
        {currentMenu === 'data' && <DataDashboard />}

        {/* Module Study */}
        {currentMenu === 'study' && <StudyDashboard />}
        
        {/* Module Projects (Work) - ĐÃ SỬA THÀNH 'project' SỐ ÍT CHO KHỚP VỚI LAYOUT */}
        {currentMenu === 'project' && (
          <ProjectDashboard 
            onProjectClick={(id) => {
              setSelectedProjectId(id);
              setCurrentMenu('project-detail');
            }} 
          />
        )}
        
        {/* Màn hình chi tiết Project */}
        {currentMenu === 'project-detail' && (
          <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-300">
            <button 
              onClick={() => setCurrentMenu('project')} // Đã sửa lại thành 'project'
              className="w-fit text-sm font-bold text-slate-500 hover:text-pink-500 transition-colors flex items-center gap-2 px-2"
            >
              &larr; Quay lại danh sách Dự án
            </button>
            <ProjectDetail projectId={selectedProjectId} />
          </div>
        )}

        {/* Module Personal (Life Garden) */}
        {currentMenu === 'personal' && <PersonalDashboard />}
        
        {/* Module Edit Profile */}
        {currentMenu === 'profile' && <EditProfile />}

      </Layout>
    </ProjectProvider>
  );
}