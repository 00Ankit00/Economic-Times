import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bell, Hexagon, Search } from 'lucide-react';
import { Avatar } from './Avatar';
import { cn } from '../lib/utils';

interface TopbarProps {
  onNewWorkflow?: () => void;
  onMenuToggle?: () => void;
}

export function Topbar({  }: TopbarProps) {
  const location = useLocation();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Close dropdowns on route change or click outside (simplified for now)
  useEffect(() => {
    setShowProfile(false);
    setShowNotifications(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Workflows', path: '/workflows' },
    { name: 'Agents', path: '/agents' },
    { name: 'Audit Logs', path: '/audit' },
    { name: 'Settings', path: '/settings' }
  ];

  // Map route to name
  const pageName = navItems.find(n => location.pathname.startsWith(n.path))?.name || 'Overview';

  return (
    <header className="fixed top-0 left-0 right-0 h-[56px] bg-sideBg border-b border-dividerLine z-50 flex items-center justify-between px-6 transition-all duration-200">
      
      {/* Left section: Logo + Breadcrumb */}
      <div className="flex items-center gap-2 lg:w-[220px] shrink-0">
        <NavLink to="/dashboard" className="flex items-center gap-2 outline-none group">
          <Hexagon className="w-5 h-5 text-primaryGreen fill-primaryGreen" />
          <span className="font-semibold text-textPrimary text-[16px] tracking-tight">AgentFlow</span>
        </NavLink>
        <span className="text-textTertiary px-1">/</span>
        <span className="text-[14px] text-textSecondary">{pageName}</span>
      </div>

      {/* Center section: Navigation Tabs */}
      <nav className="flex-1 hidden lg:flex items-center justify-center h-full">
        <div className="flex gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "px-[16px] py-[6px] text-[13px] font-medium transition-colors outline-none rounded-base",
                  isActive 
                    ? "bg-primaryGreen text-appShell font-semibold" 
                    : "text-textSecondary hover:text-textPrimary"
                )}
              >
                {item.name}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Right section: Search, System Status, Notifications, Profiler */}
      <div className="flex items-center justify-end gap-4 shrink-0 relative">
        
        {/* Search */}
        <div className="hidden md:flex items-center relative mr-2">
          <Search className="absolute left-3 w-4 h-4 text-textTertiary" />
          <input 
            id="global-search"
            type="text" 
            placeholder="Search (Cmd+K)" 
            className="bg-inputBg border border-inputBorder rounded-base pl-9 pr-4 py-1.5 text-[13px] text-textPrimary focus:border-primaryGreen focus:outline-none w-[180px] transition-all placeholder:text-textTertiary"
          />
        </div>

        {/* System Health */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-[4px] h-[4px] rounded-full bg-primaryGreen shadow-[0_0_4px_#39d353]" />
          <span className="text-[12px] text-textSecondary">Operational</span>
        </div>
        
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 text-textTertiary hover:text-textPrimary rounded-base transition-colors outline-none relative"
          >
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-1.5 right-1.5 w-[8px] h-[8px] bg-status-errorText rounded-full border-[2px] border-sideBg"></span>
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-10 w-[320px] bg-cardSurface border border-dividerLine rounded-card shadow-dropdown overflow-hidden z-50">
              <div className="px-4 py-5 flex justify-between items-center bg-cardSurface">
                <span className="text-[14px] font-semibold text-textPrimary">Notifications</span>
                <button className="text-[12px] text-primaryGreen hover:text-greenHover">Mark all read</button>
              </div>
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                {/* Example Notification */}
                <div className="px-4 py-3 border-b border-dividerLine flex items-start gap-3 hover:bg-cardHover cursor-pointer">
                  <div className="w-[6px] h-[6px] bg-primaryGreen rounded-full mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-[13px] font-medium text-textPrimary">Workflow Escalated</span>
                      <span className="text-[11px] text-textTertiary">just now</span>
                    </div>
                    <span className="text-[12px] text-textSecondary">Priya Sharma — Step 2 requires review</span>
                  </div>
                </div>
              </div>
              <div className="p-3 text-center border-t border-dividerLine cursor-pointer hover:bg-cardHover">
                <span className="text-[12px] text-primaryGreen">View all &rarr;</span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button 
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center outline-none rounded-full hover:ring-1 hover:ring-primaryGreen transition-all"
          >
            <Avatar name="Admin Demo" size="sm" />
          </button>
          
          {showProfile && (
            <div className="absolute right-0 top-10 w-[200px] bg-cardSurface border border-dividerLine rounded-card shadow-dropdown overflow-hidden z-50">
              <div className="px-4 py-4 border-b border-dividerLine">
                <p className="text-[13px] font-semibold text-textPrimary truncate">Admin Demo</p>
                <p className="text-[12px] text-textSecondary truncate">System Administrator</p>
              </div>
              <div className="py-1">
                <button className="w-full text-left px-4 py-2.5 text-[13px] text-textSecondary hover:bg-cardHover hover:text-textPrimary transition-colors flex items-center gap-2">
                   <Search className="w-3.5 h-3.5 text-textTertiary" /> Profile
                </button>
              </div>
              <div className="py-1 border-t border-dividerLine">
                <button className="w-full text-left px-4 py-2.5 text-[13px] text-status-errorText hover:bg-status-errorBg transition-colors">
                  Reset Demo Data
                </button>
              </div>
              <div className="px-4 py-3 border-t border-dividerLine text-center">
                <p className="text-[11px] text-textTertiary">AgentFlow v1.0 &mdash; Gemini</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
