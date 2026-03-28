import { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Zap, Search, ChevronDown } from 'lucide-react';
import { DashboardStats } from '../types';
import { MetricCard } from '../components/MetricCard';
import { StatusBadge } from '../components/StatusBadge';
import { Avatar } from '../components/Avatar';
import { CardSkeleton, TableRowSkeleton } from '../components/LoadingSkeleton';
import { TriggerPanel } from '../components/TriggerPanel';
import { LiveTimeAgo, LiveDuration } from '../utils/formatTime';

interface OutletContextType { openNewWorkflow: () => void; }

export function Dashboard() {
  const navigate = useNavigate();
  const { openNewWorkflow } = useOutletContext<OutletContextType>();
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeWorkflows, setActiveWorkflows] = useState<any[]>([]);
  const [recentWorkflows, setRecentWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [statsRes, activeRes, recentRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/workflow/list_paginated?status=running&limit=3'),
          fetch('/api/workflow/list_paginated?limit=5')
        ]);
        
        if (statsRes.ok) setStats(await statsRes.json());
        if (activeRes.ok) setActiveWorkflows((await activeRes.json()).workflows);
        if (recentRes.ok) setRecentWorkflows((await recentRes.json()).workflows);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchDashboard();
    const interval = setInterval(fetchDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-[32px] py-[28px] max-w-[1440px] mx-auto animate-in fade-in duration-300">
      
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[22px] font-semibold text-textPrimary">Overview</h1>
        <button className="flex items-center gap-2 bg-cardSurface border border-dividerLine px-3.5 py-2 rounded-base text-[13px] text-textSecondary hover:text-textPrimary hover:bg-cardHover transition-colors">
          Today <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading && !stats ? (
          Array.from({length: 4}).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <MetricCard 
              label="Net Revenue" value="$3,131,021" 
              trend={{ direction: 'up', text: '12.5% vs last period' }} 
            />
            <MetricCard 
              label="Active Workflows" value={stats?.active_count || 0}
              trend={{ direction: 'up', text: '4 vs yesterday' }}
              isPulsing={stats ? stats.active_count > 0 : false}
            />
            <MetricCard 
              label="Success Rate" value={`${stats?.success_rate || 0}%`}
              trend={{ direction: 'up', text: 'vs last week' }}
            />
            <MetricCard 
              label="API Calls Today" value={`${stats?.api_calls_today || 0} / 250`}
              subtitle={
                <div className="w-full mt-2 h-1 bg-dividerLine rounded-full overflow-hidden">
                   <div className="h-full bg-primaryGreen" style={{ width: `${(stats?.api_calls_today || 0) / 250 * 100}%` }} />
                </div>
              }
            />
          </>
        )}
      </div>

      {/* Main Grid: 65% left, 35% right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* LEFT COLUMN (65% ~ col-span-8) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          
          {/* Active Workflows Card */}
          <div className="bg-cardSurface rounded-card px-6 py-5">
            <div className="flex justify-between items-center mb-4">
               <div className="flex items-center gap-3">
                 <h2 className="text-[15px] font-semibold text-textPrimary">Active Workflows</h2>
                 <span className="bg-status-successBg text-primaryGreen text-[11px] font-semibold px-2 py-0.5 rounded-badge">
                   {activeWorkflows.length} running
                 </span>
               </div>
               <button onClick={openNewWorkflow} className="text-textSecondary hover:text-textPrimary transition-colors">
                 <Search className="w-4 h-4" />
               </button>
            </div>

            {loading ? (
              <TableRowSkeleton />
            ) : activeWorkflows.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-card border border-dashed border-inputBorder flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-textTertiary" />
                </div>
                <h3 className="text-[14px] font-medium text-textSecondary mb-3">No workflows running</h3>
                <button onClick={openNewWorkflow} className="bg-primaryGreen text-appShell px-4 py-2 rounded-base text-[14px] font-semibold hover:bg-greenHover active:scale-98 transition-all">
                   + Start New Workflow
                </button>
              </div>
            ) : (
              <div className="divide-y divide-dividerLine">
                {activeWorkflows.map(wf => (
                  <div key={wf.workflow_id} className="py-4 flex flex-col gap-3 group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <Avatar name={wf.employee_name} size="md" />
                         <div>
                           <div className="flex items-center gap-2">
                             <p className="text-[13px] font-medium text-textPrimary leading-none">{wf.employee_name}</p>
                             <span className="bg-inputBg text-textSecondary text-[11px] px-2 py-0.5 rounded-badge">
                               {wf.employee_role}
                             </span>
                           </div>
                         </div>
                      </div>
                      <span className="text-[11px] text-textTertiary">
                        <LiveTimeAgo date={wf.created_at} prefix="Started " />
                      </span>
                    </div>

                    <div className="flex items-center gap-4 py-1">
                      <div className="flex-1 h-1.5 bg-dividerLine rounded-full overflow-hidden">
                        <div className="h-full bg-primaryGreen transition-all" style={{ width: `${(wf.current_step / wf.total_steps) * 100}%` }} />
                      </div>
                      <span className="text-[11px] text-textTertiary min-w-[65px] text-right">Step {wf.current_step} of {wf.total_steps}</span>
                    </div>

                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen animate-pulse-ring" />
                         <span className="text-[11px] font-semibold bg-inputBg text-textSecondary px-2 py-0.5 rounded-badge uppercase tracking-wide">Action agent</span>
                         <span className="text-[12px] text-textSecondary">Provisioning workspace...</span>
                       </div>
                       
                       <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => navigate(`/workflow/${wf.workflow_id}`)} className="text-[12px] text-textSecondary hover:text-textPrimary bg-transparent border border-inputBorder px-3 py-1.5 rounded-base hover:border-primaryGreen transition-colors">
                           View Details
                         </button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Completions Table */}
          <div className="bg-cardSurface rounded-card overflow-hidden">
             <div className="px-6 py-5 flex justify-between items-center border-b border-dividerLine bg-cardSurface">
               <h2 className="text-[15px] font-semibold text-textPrimary">Recent Completions</h2>
               <div className="flex gap-1">
                 <button className="px-3 py-1 bg-primaryGreen text-appShell text-[11px] font-bold rounded-badge">Today</button>
                 <button className="px-3 py-1 bg-transparent text-textSecondary border border-inputBorder rounded-badge text-[11px] font-medium">Week</button>
                 <button className="px-3 py-1 bg-transparent text-textSecondary border border-inputBorder rounded-badge text-[11px] font-medium">All</button>
               </div>
             </div>
             
             <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse min-w-[600px]">
                 <thead>
                   <tr className="bg-[#111520] text-[11px] uppercase tracking-[0.06em] text-textTertiary font-semibold">
                     <th className="px-4 py-3 font-semibold">Name</th>
                     <th className="px-4 py-3 font-semibold">Role</th>
                     <th className="px-4 py-3 font-semibold">Status</th>
                     <th className="px-4 py-3 font-semibold text-right">Duration</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-dividerLine text-[13px] text-textSecondary">
                   {recentWorkflows.map(wf => (
                     <tr key={wf.workflow_id} onClick={() => navigate(`/workflow/${wf.workflow_id}`)} className="hover:bg-cardHover cursor-pointer transition-colors">
                       <td className="px-4 py-3.5">
                         <div className="flex items-center gap-3">
                           <Avatar name={wf.employee_name} size="md" className="sm:flex hidden" />
                           <div>
                             <p className="text-textPrimary font-medium">{wf.employee_name}</p>
                             <p className="font-mono text-[10px] text-textTertiary">{wf.workflow_id.substring(0,8)}</p>
                           </div>
                         </div>
                       </td>
                       <td className="px-4 py-3.5">{wf.employee_role}</td>
                       <td className="px-4 py-3.5"><StatusBadge status={wf.status} /></td>
                       <td className="px-4 py-3.5 text-right font-mono text-[12px]">
                         <LiveDuration start={wf.created_at} end={wf.updated_at} isRunning={false} />
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
        
        {/* RIGHT COLUMN (35% ~ col-span-4) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
           
           {/* Trigger Panel */}
           <TriggerPanel onStart={(id) => navigate(`/workflow/${id}`)} />
           
           {/* Notifications */}
           <div className="bg-cardSurface rounded-card px-6 py-5">
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-[15px] font-semibold text-textPrimary">Notifications</h2>
               <button className="text-[12px] text-primaryGreen hover:text-greenHover font-medium transition-colors">Mark all read</button>
             </div>
             <div className="space-y-0">
               {[1, 2].map(i => (
                 <div key={i} className="py-3 border-b border-dividerLine last:border-0 flex items-start gap-3">
                   <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen mt-1.5 shrink-0" />
                   <div>
                     <p className="text-[13px] font-medium text-textPrimary leading-snug">ServiceNow Auth Warning</p>
                     <p className="text-[12px] text-textSecondary mt-0.5">Integration token expires in {3 - i} days</p>
                     <p className="text-[11px] text-textTertiary mt-1">
                       <LiveTimeAgo date={new Date(Date.now() - i * 45 * 60000)} />
                     </p>
                   </div>
                 </div>
               ))}
             </div>
           </div>

           {/* Activity Feed */}
           <div className="bg-cardSurface rounded-card px-6 py-5">
             <h2 className="text-[15px] font-semibold text-textPrimary mb-4">Activities</h2>
             <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar agentType="Orchestrator" size="sm" />
                  <div className="flex-1">
                    <p className="text-[13px] text-textSecondary"><span className="text-textPrimary">Orchestrator</span> completed wf_abc123</p>
                    <p className="text-[11px] text-textTertiary mt-0.5">
                      <LiveTimeAgo date={new Date(Date.now() - 30 * 1000)} />
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Avatar agentType="Action" size="sm" />
                  <div className="flex-1">
                    <p className="text-[13px] text-textSecondary">Retried Jira ticket (attempt 2/3)</p>
                    <p className="text-[11px] text-textTertiary mt-0.5">
                      <LiveTimeAgo date={new Date(Date.now() - 180 * 1000)} />
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Avatar agentType="Verifier" size="sm" />
                  <div className="flex-1">
                    <p className="text-[13px] text-textSecondary">Approved payroll step for Priya</p>
                    <p className="text-[11px] text-textTertiary mt-0.5">
                      <LiveTimeAgo date={new Date(Date.now() - 240 * 1000)} />
                    </p>
                  </div>
                </div>
             </div>
           </div>

           {/* System Health */}
           <div className="bg-cardSurface rounded-card px-6 py-5">
             <h2 className="text-[15px] font-semibold text-textPrimary mb-4">System Health</h2>
             
             <div className="space-y-4">
               <div className="flex justify-between items-center">
                 <div>
                   <p className="text-[13px] text-textPrimary">Gemini API</p>
                   <p className="text-[11px] text-textTertiary">gemini-2.5-flash</p>
                 </div>
                 <div className="flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen" />
                   <span className="text-[12px] text-textSecondary">Connected</span>
                 </div>
               </div>

               <div className="flex justify-between items-center">
                 <div>
                   <p className="text-[13px] text-textPrimary">Database cluster</p>
                   <p className="text-[11px] text-textTertiary">421 active records</p>
                 </div>
                 <div className="flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen" />
                   <span className="text-[12px] text-textSecondary">Healthy</span>
                 </div>
               </div>

               <div className="flex justify-between items-center">
                 <div>
                   <p className="text-[13px] text-textPrimary">SSE Stream</p>
                   <p className="text-[11px] text-textTertiary">WebSocket transport</p>
                 </div>
                 <div className="flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen animate-pulse" />
                   <span className="text-[12px] text-textSecondary">Active</span>
                 </div>
               </div>
               
             </div>
           </div>

        </div>
      </div>
    </div>
  );
}
