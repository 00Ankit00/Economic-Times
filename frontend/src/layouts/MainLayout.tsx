import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { Sidebar } from '../components/Sidebar';
import { NewWorkflowModal } from '../components/NewWorkflowModal';

export function MainLayout() {
  const [isNewWorkflowOpen, setIsNewWorkflowOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isNewWorkflowOpen) setIsNewWorkflowOpen(false);
      // Cmd+K for search simulation
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // focus search
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNewWorkflowOpen]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-appShell text-textSecondary font-sans selection:bg-primaryGreen/20 selection:text-textPrimary">
      <Topbar 
        onMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      <div className="flex flex-1 pt-[56px] overflow-hidden relative">
        <Sidebar 
          isMobileOpen={isMobileSidebarOpen}
          closeMobile={() => setIsMobileSidebarOpen(false)}
          onNewWorkflow={() => setIsNewWorkflowOpen(true)}
        />

        {/* The main content area lives on mainBg */}
        <main className="flex-1 overflow-y-auto bg-mainBg relative custom-scrollbar lg:ml-[80px] xl:ml-[220px] pb-10">
          <Outlet context={{ openNewWorkflow: () => setIsNewWorkflowOpen(true) }} />
        </main>
      </div>

      <NewWorkflowModal 
        isOpen={isNewWorkflowOpen} 
        onClose={() => setIsNewWorkflowOpen(false)} 
      />
    </div>
  );
}
