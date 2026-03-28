import { useState, useEffect } from 'react';
import { Search, Download } from 'lucide-react';
import { LogEntry } from '../types';
import { Avatar } from '../components/Avatar';
import { TableRowSkeleton } from '../components/LoadingSkeleton';
import { cn } from '../lib/utils';
import { StatusBadge } from '../components/StatusBadge';

export function AuditLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/workflow/list_paginated');
        if (res.ok) {
          // Mock data logic for demonstration, would be /api/logs in prod
          await res.json();
          setLogs([{
            id: 'log-1', workflow_id: 'wf_abc123', step_index: 2, action: 'Created Jira ticket',
            status: 'success', agent_name: 'Action', log_type: 'action', created_at: new Date().toISOString()
          }, {
            id: 'log-2', workflow_id: 'wf_def456', step_index: 4, action: 'Validation failed - retrying',
            status: 'retry', agent_name: 'Verifier', log_type: 'retry', created_at: new Date(Date.now()-60000).toISOString()
          }]);
        }
      } catch (err) { console.error(err) }
      setLoading(false);
    };
    fetchLogs();
  }, [filter]);

  return (
    <div className="px-[32px] py-[28px] max-w-[1440px] mx-auto animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[22px] font-semibold text-textPrimary">Global Audit Logs</h1>
        <div className="flex gap-2">
          <button className="text-[13px] bg-transparent text-textSecondary border border-inputBorder rounded-base px-4 py-2 hover:bg-cardSurface hover:text-textPrimary transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button className="text-[13px] bg-transparent text-textSecondary border border-inputBorder rounded-base px-4 py-2 hover:bg-cardSurface hover:text-textPrimary transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" /> Export JSON
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div className="relative w-full md:w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-textTertiary" />
          <input 
            type="text" 
            placeholder="Search logs, IDs, or references..." 
            className="w-full bg-inputBg border border-inputBorder rounded-input pl-9 pr-8 py-2 text-[13px] text-textPrimary focus:border-primaryGreen focus:outline-none transition-all placeholder:text-textTertiary"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
          {['All', 'Orchestrator', 'Retrieval', 'Decision', 'Action', 'Verifier'].map(f => {
            const active = filter === f;
            return (
              <button 
                key={f} onClick={() => setFilter(f)}
                className={cn("px-[14px] py-[6px] rounded-badge text-[13px] transition-colors whitespace-nowrap", 
                  active ? "bg-primaryGreen text-appShell font-semibold" : "bg-transparent border border-inputBorder text-textSecondary hover:bg-cardSurface hover:text-textPrimary"
                )}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-cardSurface rounded-card border border-cardSurface shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead className="bg-[#111520] h-[40px]">
              <tr className="text-[11px] uppercase tracking-[0.06em] text-textTertiary font-semibold border-b border-dividerLine">
                <th className="px-5 py-0 w-[140px]">Timestamp</th>
                <th className="px-5 py-0 w-[140px]">Workflow</th>
                <th className="px-5 py-0 w-[60px]">Step</th>
                <th className="px-5 py-0 w-[140px]">Agent</th>
                <th className="px-5 py-0 min-w-[200px]">Action</th>
                <th className="px-5 py-0 w-[140px]">Confidence</th>
                <th className="px-5 py-0 w-[100px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dividerLine text-[13px] text-textSecondary">
              {loading ? (
                Array.from({length: 6}).map((_, i) => <tr key={i}><td colSpan={7}><TableRowSkeleton /></td></tr>)
              ) : (
                logs.filter(log => filter === 'All' || log.agent_name === filter).map(log => {
                   const isRecovery = log.log_type === 'retry' || log.log_type === 'fallback';
                   const isEscalate = log.log_type === 'error' || log.log_type === 'escalation';

                   return (
                     <tr key={log.id} className="h-[56px] hover:bg-cardHover transition-colors cursor-pointer group">
                       <td className={cn("px-5 py-0 font-mono text-[11px] text-textTertiary border-l-[2px]", isRecovery ? "border-status-warningText" : isEscalate ? "border-status-errorText" : "border-transparent")}>
                         {new Date(log.created_at).toISOString().replace('T', ' ').substring(0, 19)}
                       </td>
                       <td className="px-5 py-0">
                         <span className="font-mono text-[11px] text-textPrimary hover:text-primaryGreen hover:underline cursor-pointer">{log.workflow_id.substring(0, 8)}</span>
                       </td>
                       <td className="px-5 py-0 text-textTertiary">
                         S{log.step_index || 1}
                       </td>
                       <td className="px-5 py-0">
                         <div className="flex items-center gap-2">
                           <Avatar agentType={log.agent_name} size="sm" />
                           <span className="font-medium text-textPrimary">{log.agent_name}</span>
                         </div>
                       </td>
                       <td className="px-5 py-0 break-words group-hover:text-textPrimary transition-colors">
                         {log.action}
                       </td>
                       <td className="px-5 py-0">
                         <div className="flex items-center gap-2">
                           <div className="w-[48px] h-[4px] bg-dividerLine rounded-full overflow-hidden shrink-0">
                             <div className="h-full bg-primaryGreen" style={{ width: '94%' }} />
                           </div>
                           <span className="font-mono text-[11px] text-primaryGreen tracking-tight">94%</span>
                         </div>
                       </td>
                       <td className="px-5 py-0">
                          <StatusBadge status={log.status} />
                       </td>
                     </tr>
                   )
                })
              )}
            </tbody>
          </table>
        </div>
        
        <div className="bg-[#111520] border-t border-dividerLine px-4 py-3 flex items-center justify-between">
          <span className="text-[12px] text-textTertiary">Showing 1-50 of 4,021 logs</span>
        </div>
      </div>

    </div>
  );
}
