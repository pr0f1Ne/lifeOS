import React, { useState } from 'react';
import Layout from './components/Layout';
import ProjectDashboard from './pages/ProjectDashboard';
import ProjectDetail from './pages/ProjectDetail';
import DataDashboard from './pages/DataDashboard';
import StudyDashboard from './pages/StudyDashboard';
import PersonalDashboard from './pages/PersonalDashboard';
import Welcome from './pages/Welcome';

function App() {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [currentMenu, setCurrentMenu] = useState('data'); 
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // --- LOGIC ĐIỀU HƯỚNG ---
  const handleOnboardingSelect = (path: string) => {
    setCurrentMenu(path);
    setHasOnboarded(true);
  };

  const handleMenuClick = (menu: string) => {
    setCurrentMenu(menu);
    setSelectedProjectId(null); 
  };

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentMenu('project-detail');
  };

  // --- GIAO DIỆN POPUP CHÀO MỪNG ---
  if (!hasOnboarded) {
    return <Welcome onSelect={handleOnboardingSelect} />;
  }

  // --- GIAO DIỆN CHÍNH SAU KHI VÀO HỆ THỐNG ---
  return (
    <Layout activeMenu={currentMenu} onMenuClick={handleMenuClick}>
      {currentMenu === 'data' && <DataDashboard />}
      {currentMenu === 'study' && <StudyDashboard />}
      {currentMenu === 'personal' && <PersonalDashboard />}
      
      {currentMenu === 'project' && (
        <ProjectDashboard onProjectClick={handleProjectClick} />
      )}

      {currentMenu === 'project-detail' && (
        <div className="flex flex-col h-full animate-in fade-in duration-300">
          <button 
            onClick={() => setCurrentMenu('project')}
            className="mb-4 text-sm font-semibold text-slate-500 hover:text-primary transition-colors flex items-center gap-2 w-fit px-3 py-1.5 bg-white/50 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 shadow-sm"
          >
            &larr; Quay lại danh sách Dự án
          </button>
          <ProjectDetail />
        </div>
      )}
    </Layout>
  );
}

export default App;