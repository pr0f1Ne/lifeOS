import React, { useState } from 'react';
import Layout from './components/Layout';
import DataDashboard from './pages/DataDashboard';
import StudyDashboard from './pages/StudyDashboard';
import ProjectDashboard from './pages/ProjectDashboard';
import ProjectDetail from './pages/ProjectDetail';
import PersonalDashboard from './pages/PersonalDashboard';
import Welcome from './pages/Welcome';

export default function App() {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [currentMenu, setCurrentMenu] = useState('data'); 
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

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

  if (!hasOnboarded) {
    return <Welcome onSelect={handleOnboardingSelect} />;
  }

  return (
    <Layout activeMenu={currentMenu} onMenuClick={handleMenuClick}>
      {currentMenu === 'data' && <DataDashboard />}
      {currentMenu === 'study' && <StudyDashboard />}
      {currentMenu === 'personal' && <PersonalDashboard />}
      
      {currentMenu === 'project' && (
        <ProjectDashboard onProjectClick={handleProjectClick} />
      )}

      {currentMenu === 'project-detail' && (
        <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-300">
          <button 
            onClick={() => setCurrentMenu('project')}
            className="text-xs font-bold text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 w-fit px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl shadow-sm"
          >
            &larr; Quay lại danh sách Dự án
          </button>
          <ProjectDetail />
        </div>
      )}
    </Layout>
  );
}