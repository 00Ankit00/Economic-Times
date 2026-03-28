import { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Search, Download, Eye, Trash2, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { Avatar } from '../components/Avatar';
import { TableRowSkeleton } from '../components/LoadingSkeleton';
import { cn } from '../lib/utils';
import { WorkflowState } from '../types';
import { LiveDuration } from '../utils/formatTime';

export function Workflows() {
  const navigate = useNavigate();
  const { openNewWorkflow } = useOutletContext<{ openNewWorkflow: () => void }>();
  const [workflows, setWorkflows] = useState<WorkflowState[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const fetchWfs = async () => {
      setLoading(true);
      try {
        const url = filter === 'All' ? '/api/workflow/list' : `/api/workflow/list?status=${filter.toLowerCase()}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setWorkflows(data.workflows || []);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchWfs();
  }, [filter]);

  // Reset page when filter changes
  useEffect(() => setCurrentPage(1), [filter]);

  const totalPages = Math.max(1, Math.ceil(workflows.length / itemsPerPage));
  const paginatedWorkflows = workflows.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleSelectAll = () => {
    if (selectedIds.size === workflows.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(workflows.map(w => w.workflow_id)));
  };

  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };



  return (
    <div className="px-[32px] py-[28px] max-w-[1440px] mx-auto animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-[22px] font-semibold text-textPrimary">All Workflows</h1>
          <span className="bg-cardHover text-textSecondary text-[14px] px-3 py-1 rounded-full font-medium">{workflows.length} total</span>
        </div>
        <div className="flex gap-3">
          <button className="text-[13px] text-textSecondary border border-inputBorder rounded-base px-4 py-2 hover:text-textPrimary hover:bg-cardSurface transition-colors">Export All</button>
          <button onClick={openNewWorkflow} className="text-[13px] bg-primaryGreen text-appShell font-semibold px-4 py-2 rounded-base hover:bg-greenHover transition-colors">+ New Workflow</button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div className="relative w-full md:w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-textTertiary" />
          <input 
            type="text" 
            placeholder="Search by name, role, or ID..." 
            className="w-full bg-inputBg border border-inputBorder rounded-input pl-9 pr-8 py-2 text-[13px] text-textPrimary focus:border-primaryGreen focus:ring-1 focus:ring-primaryGreen outline-none transition-all placeholder:text-textTertiary"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
          {['All', 'Running', 'Complete', 'Failed', 'Escalated'].map(f => {
            const active = filter === f;
            return (
              <button 
                key={f} onClick={() => setFilter(f)}
                className={cn("px-[14px] py-[6px] rounded-badge text-[13px] transition-colors whitespace-nowrap", 
                  active ? "bg-primaryGreen text-appShell font-semibold" : "bg-transparent border border-inputBorder text-textSecondary hover:bg-cardSurface"
                )}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-cardSurface rounded-card overflow-hidden shadow-sm relative border border-cardSurface">
        
        {/* Bulk Actions Bar */}
        {selectedIds.size > 0 && (
          <div className="absolute top-0 left-0 right-0 h-[40px] bg-status-successBg z-10 flex items-center justify-between px-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
               <button onClick={toggleSelectAll} className="w-4 h-4 rounded-[4px] border border-primaryGreen bg-primaryGreen flex items-center justify-center">
                 <CheckCircle2 className="w-3 h-3 text-appShell" />
               </button>
               <span className="text-[13px] font-semibold text-primaryGreen">{selectedIds.size} selected</span>
            </div>
            <div className="flex gap-2">
              <button className="text-[12px] text-primaryGreen hover:text-greenHover px-3 font-medium">Export</button>
              <button onClick={async () => {
                if (window.confirm(`Delete ${selectedIds.size} workflows?`)) {
                  for (const id of selectedIds) await fetch(`/api/workflow/${id}`, { method: 'DELETE' });
                  setSelectedIds(new Set());
                  window.location.reload();
                }
              }} className="text-[12px] text-status-errorText hover:text-red-400 px-3 font-medium">Delete</button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-[#111520] h-[40px]">
              <tr className="text-[11px] uppercase tracking-[0.06em] text-textTertiary font-semibold border-b border-dividerLine">
                <th className="px-4 py-0 w-[40px]">
                  <button onClick={toggleSelectAll} className="w-4 h-4 rounded-[4px] border border-inputBorder flex items-center justify-center hover:border-textTertiary">
                    {selectedIds.size === workflows.length && workflows.length > 0 && <CheckCircle2 className="w-3 h-3 border-transparent" />}
                  </button>
                </th>
                <th className="px-4 py-0 w-[240px]">Employee</th>
                <th className="px-4 py-0 w-[120px]">Status</th>
                <th className="px-4 py-0 w-[180px]">Progress</th>
                <th className="px-4 py-0 w-[120px] text-right">Duration</th>
                <th className="px-4 py-0 w-[100px] text-center">Recovered</th>
                <th className="px-4 py-0 w-[100px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dividerLine text-[13px] text-textSecondary">
              {loading ? (
                Array.from({length: 6}).map((_, i) => (
                  <tr key={i}><td colSpan={7}><TableRowSkeleton /></td></tr>
                ))
              ) : workflows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <p className="text-[15px] font-medium text-textPrimary">No workflows found</p>
                    <p className="text-[13px] text-textSecondary mt-1">Try adjusting your filters</p>
                  </td>
                </tr>
              ) : (
                paginatedWorkflows.map(wf => {
                  const isChecked = selectedIds.has(wf.workflow_id);
                  return (
                    <tr 
                      key={wf.workflow_id} 
                      onClick={() => navigate(`/workflow/${wf.workflow_id}`)} 
                      className={cn("h-[56px] group transition-colors cursor-pointer", isChecked ? "bg-greenMuted" : "hover:bg-cardHover")}
                    >
                      <td className={cn("px-4 py-0 border-l-[2px]", isChecked ? "border-primaryGreen" : "border-transparent")}>
                        <button onClick={(e) => toggleSelect(wf.workflow_id, e)} className={cn("w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors", isChecked ? "bg-primaryGreen border-primaryGreen" : "border-inputBorder group-hover:border-textTertiary")}>
                          {isChecked && <CheckCircle2 className="w-3 h-3 text-appShell" />}
                        </button>
                      </td>
                      <td className="px-4 py-0">
                         <div className="flex items-center gap-3">
                           <Avatar name={wf.employee_name} size="md" />
                           <div className="flex flex-col justify-center">
                             <span className="text-[13px] font-medium text-textPrimary leading-none">{wf.employee_name}</span>
                             <span className="font-mono text-[11px] text-textTertiary mt-0.5">{wf.workflow_id.substring(0,8)}</span>
                           </div>
                         </div>
                      </td>
                      <td className="px-4 py-0"><StatusBadge status={wf.status || 'unknown'} /></td>
                      <td className="px-4 py-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-textTertiary w-[24px] text-right">{wf.current_step}/{wf.total_steps}</span>
                          <div className="w-[60px] h-[4px] bg-dividerLine rounded-full overflow-hidden shrink-0">
                             <div className="h-full bg-primaryGreen" style={{ width: `${(wf.current_step / wf.total_steps) * 100}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-0 text-right font-mono text-[12px] text-textTertiary">
                        <LiveDuration start={wf.created_at} end={wf.updated_at} isRunning={wf.status === 'running'} />
                      </td>
                      <td className="px-4 py-0 text-center">
                        {wf.status === 'complete' ? (
                           <span className="bg-status-warningBg text-status-warningText text-[11px] font-semibold px-2 py-0.5 rounded-badge">1</span>
                        ) : (
                           <span className="text-textTertiary">—</span>
                        )}
                      </td>
                      <td className="px-4 py-0 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1.5 text-textTertiary hover:text-textPrimary rounded-base hover:bg-inputBg transition-colors" onClick={(e) => e.stopPropagation()}><Eye className="w-4 h-4" /></button>
                          <button className="p-1.5 text-textTertiary hover:text-textPrimary rounded-base hover:bg-inputBg transition-colors" onClick={(e) => e.stopPropagation()}><Download className="w-4 h-4" /></button>
                          <button className="p-1.5 text-textTertiary hover:text-status-errorText rounded-base hover:bg-status-errorBg transition-colors" onClick={async (e) => {
                            e.stopPropagation();
                            if (window.confirm('Delete this workflow?')) {
                              await fetch(`/api/workflow/${wf.workflow_id}`, { method: 'DELETE' });
                              setWorkflows(workflows.filter(w => w.workflow_id !== wf.workflow_id));
                            }
                          }}><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-[#111520] border-t border-dividerLine px-4 py-3 flex items-center justify-between">
          <span className="text-[12px] text-textTertiary">
            Showing {workflows.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}-
            {Math.min(currentPage * itemsPerPage, workflows.length)} of {workflows.length}
          </span>
          <div className="flex items-center gap-1">
             {Array.from({ length: totalPages }).map((_, i) => (
               <button
                 key={i + 1}
                 onClick={() => setCurrentPage(i + 1)}
                 className={cn(
                   "w-7 h-7 flex items-center justify-center rounded-[6px] font-medium text-[13px] transition-colors",
                   currentPage === i + 1 
                     ? "bg-primaryGreen text-appShell font-bold border border-primaryGreen" 
                     : "text-textSecondary hover:bg-cardSurface border border-inputBorder"
                 )}
               >
                 {i + 1}
               </button>
             ))}
          </div>
          <select 
            className="bg-transparent border border-inputBorder text-textSecondary text-[12px] rounded-[6px] px-2 py-1 outline-none"
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
          >
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>
      </div>
    </div>
  );
}
