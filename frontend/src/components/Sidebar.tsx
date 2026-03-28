import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlayCircle, Cpu, ShieldAlert, Search } from 'lucide-react';
import { DashboardStats } from '../types';
import { Avatar } from './Avatar';
import { cn } from '../lib/utils';

interface SidebarProps {
  onNewWorkflow?: () => void;
  isMobileOpen?: boolean;
  closeMobile?: () => void;
}

export function Sidebar(props: SidebarProps) {
  const { isMobileOpen, closeMobile } = props;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const location = useLocation();

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const res = await fetch('/api/stats');
        if (res.ok) setStats(await res.json());
      } catch (e) { console.error(e) }
    };
    fetchSidebarData();
    const int = setInterval(fetchSidebarData, 15000);
    return () => clearInterval(int);
  }, []);

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Workflows', path: '/workflows', icon: PlayCircle },
    { name: 'Agents', path: '/agents', icon: Cpu },
    { name: 'Audit Logs', path: '/audit', icon: ShieldAlert }
  ];

  const settingsItems = [
    { name: 'API Settings', path: '/settings' },
    { name: 'Notifications', path: '/settings/notifications' },
    { name: 'Data Management', path: '/settings/data' },
    { name: 'Help Centre', path: '/help' }
  ];

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-40 flex flex-col h-full bg-sideBg w-[220px] transition-transform duration-300 xl:translate-x-0 pt-[56px]",
      isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-[80px] xl:w-[220px]"
    )}>
      
      <div className="flex-1 overflow-y-auto px-3 py-5 custom-scrollbar flex flex-col gap-6">
        
        <div className="relative hidden xl:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-textTertiary" />
          <input 
            type="text" 
            placeholder="Search..."
            className="w-full bg-cardSurface border border-dividerLine rounded-input py-2 pl-9 pr-8 text-[13px] text-textPrimary placeholder:text-textTertiary focus:border-primaryGreen focus:outline-none transition-colors"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-textTertiary font-medium bg-sideBg px-1 rounded">⌘K</span>
        </div>

        {/* Dashboards Section */}
        <div>
          <div className="px-3 mb-4 hidden xl:block space-y-2">
            <button onClick={props.onNewWorkflow} className="w-full text-[13px] bg-primaryGreen text-appShell font-semibold py-2 rounded-base hover:bg-greenHover transition-colors">+ New Workflow</button>
            <button onClick={() => {
              window.dispatchEvent(new CustomEvent('demo-workflow'));
              props.onNewWorkflow?.();
            }} className="w-full text-[13px] bg-transparent border border-inputBorder text-textSecondary font-semibold py-2 rounded-base hover:bg-cardSurface hover:text-textPrimary transition-colors">Run Demo Workflow</button>
          </div>
          <h3 className="text-[11px] font-semibold text-textTertiary uppercase tracking-[0.08em] mb-2 px-3 xl:block hidden">Dashboards</h3>
          <div className="space-y-1">
             {navItems.map(item => {
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <NavLink key={item.path} to={item.path} onClick={closeMobile} className={cn(
                    "flex items-center gap-3 px-4 py-[10px] rounded-base text-[13px] transition-colors group",
                    isActive 
                      ? "bg-primaryGreen text-appShell font-semibold" 
                      : "text-textSecondary hover:bg-cardSurface hover:text-textPrimary"
                  )}>
                    <item.icon className={cn("w-[18px] h-[18px]", isActive ? "text-appShell" : "text-textTertiary group-hover:text-textSecondary")} />
                    <span className="lg:hidden xl:inline">{item.name}</span>
                  </NavLink>
                );
             })}
          </div>
        </div>

        {/* Settings Section */}
        <div className="hidden xl:block">
          <h3 className="text-[11px] font-semibold text-textTertiary uppercase tracking-[0.08em] mb-2 px-3 mt-4">Settings</h3>
          <div className="space-y-1">
             {settingsItems.map(item => (
                <NavLink key={item.path} to={item.path} onClick={closeMobile} className={cn(
                  "flex items-center gap-3 px-4 py-[10px] rounded-base text-[13px] transition-colors text-textSecondary hover:bg-cardSurface hover:text-textPrimary",
                  location.pathname === item.path && "bg-cardSurface text-textPrimary"
                )}>
                  {item.name}
                </NavLink>
             ))}
          </div>
        </div>

      </div>

      {/* Footer Stats & User */}
      <div className="p-3 mb-2 hidden xl:block">
        <div className="flex items-center gap-2 px-2 pb-4">
          <Avatar name="Admin Demo" size="sm" />
          <div className="flex flex-col">
            <span className="text-[13px] font-medium text-textPrimary leading-none">Admin Demo</span>
            <span className="text-[11px] text-textSecondary mt-1">System Administrator</span>
          </div>
        </div>

        <div className="bg-mainBg rounded-[8px] p-3 space-y-2.5">
          <div className="flex justify-between items-center text-[12px]">
            <span className="text-textSecondary">Workflows today</span>
            <span className="text-textPrimary">{stats?.workflows_today || 0}</span>
          </div>
          <div className="flex justify-between items-center text-[12px]">
            <span className="text-textSecondary">Success rate</span>
            <span className="text-textPrimary">{stats?.success_rate || 0}%</span>
          </div>
          <div className="pt-2 border-t border-dividerLine">
            <div className="flex justify-between items-center text-[12px] mb-2">
              <span className="text-textSecondary">API calls</span>
              <span className="text-textPrimary">{stats?.api_calls_today || 0}/250</span>
            </div>
            <div className="w-full h-1 bg-dividerLine rounded-full overflow-hidden">
               <div className="h-full bg-primaryGreen" style={{width: `${(stats?.api_calls_today || 0) / 250 * 100}%`}}></div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
