import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Download, Trash2, Calendar, User, Tag } from 'lucide-react';
import { WorkflowState } from '../types';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { StepTracker } from '../components/StepTracker';
import { AuditTable } from '../components/AuditTable';
import { MetricCards } from '../components/MetricCards';
import { useWorkflowStream } from '../hooks/useWorkflowStream';
import { LiveTimeAgo, LiveDuration } from '../utils/formatTime';


export function WorkflowDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workflow, setWorkflow] = useState<WorkflowState | null>(null);
  const { entries, isComplete } = useWorkflowStream(id || null);

  useEffect(() => {
    // Initial fetch, or refetch when complete
    if (!workflow || isComplete) {
      fetch(`/api/workflow/status/${id}`)
        .then(r => r.json())
        .then(setWorkflow)
        .catch(console.error);
    }
  }, [id, isComplete]);

  if (!workflow) {
    return (
      <div className="flex items-center justify-center h-full text-[14px] text-textSecondary font-medium">
         <div className="w-5 h-5 rounded-full border-2 border-primaryGreen/30 border-t-primaryGreen animate-spin mr-3" />
         Loading workflow state...
      </div>
    );
  }

  return (
    <div className="px-[32px] py-[28px] max-w-[1440px] mx-auto animate-in fade-in duration-300 pb-20">
      
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/workflows')} className="flex items-center gap-1.5 text-[13px] text-textSecondary hover:text-textPrimary bg-transparent px-2 py-1 -ml-2 rounded-base transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <span className="text-[13px] text-textTertiary px-1">|</span>
          <span className="text-[13px] text-textSecondary tracking-wide">Dashboard / Workflows / <span className="text-textPrimary">{workflow.employee_name}</span></span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[13px] text-textTertiary tracking-tight">{workflow.workflow_id}</span>
            <button onClick={() => navigator.clipboard.writeText(workflow.workflow_id)} className="p-1 text-textTertiary hover:text-textPrimary hover:bg-cardSurface rounded-base transition-colors">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => window.open(`/api/export/workflow/${workflow.workflow_id}`, '_blank')} className="text-[12px] bg-transparent text-textSecondary border border-inputBorder rounded-base px-3 py-1.5 hover:bg-cardSurface hover:text-textPrimary transition-colors flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button className="text-[12px] bg-transparent text-textSecondary border border-inputBorder rounded-base px-3 py-1.5 hover:bg-cardSurface hover:text-textPrimary transition-colors flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export PDF
            </button>
            <button onClick={() => {
              if (window.confirm('Are you sure you want to delete this workflow?')) {
                fetch(`/api/workflow/${workflow.workflow_id}`, { method: 'DELETE' }).then(() => navigate('/workflows'));
              }
            }} className="text-[12px] bg-transparent text-status-errorText border border-[#3d1414] rounded-base px-3 py-1.5 hover:bg-status-errorBg transition-colors flex items-center gap-1.5 ml-2">
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </div>
      </div>

      {/* Employee Header Card */}
      <div className="bg-cardSurface rounded-card px-6 py-5 border-l-[2px] border-primaryGreen mb-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          <div className="md:col-span-4 flex items-center gap-4 border-r border-dividerLine pr-6">
             <div className="relative">
               <Avatar name={workflow.employee_name} size="xl" />
               {workflow.status === 'running' && (
                 <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-primaryGreen border-[2px] border-cardSurface rounded-full animate-pulse-ring" />
               )}
               {workflow.status === 'complete' && (
                 <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#6ee87a] border-[2px] border-cardSurface rounded-full" />
               )}
             </div>
             <div>
               <h2 className="text-[20px] font-semibold text-textPrimary leading-tight mb-1">{workflow.employee_name}</h2>
               <div className="flex items-center gap-2">
                 <span className="text-[14px] text-textSecondary">{workflow.employee_role}</span>
                 <span className="text-[11px] bg-inputBg border border-inputBorder text-textSecondary px-2 py-0.5 rounded-badge uppercase tracking-wider">{workflow.department}</span>
               </div>
             </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-2 gap-y-4 gap-x-6">
            <div className="flex items-center gap-2 text-textSecondary">
              <Calendar className="w-4 h-4 text-textTertiary" />
              <span className="text-[13px]">{workflow.start_date || 'Oct 24, 2024'}</span>
            </div>
            <div className="flex items-center gap-2 text-textSecondary">
              <User className="w-4 h-4 text-textTertiary" />
              <span className="text-[13px]">Sarah Jenkins</span>
            </div>
            <div className="flex items-center gap-2 text-textSecondary">
              <Tag className="w-4 h-4 text-textTertiary" />
              <span className="text-[13px] font-mono tracking-tight">EMP-889021</span>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col items-end justify-center border-l border-dividerLine pl-6 h-full">
            <StatusBadge status={workflow.status || 'unknown'} isLarge className="mb-2" />
            <div className="flex items-baseline gap-2">
               <span className="font-mono text-[20px] font-semibold text-textPrimary tracking-tight">
                 <LiveDuration start={workflow.created_at} end={workflow.updated_at} isRunning={workflow.status === 'running'} />
               </span>
            </div>
            <span className="text-[12px] text-textTertiary mt-0.5 mb-2">
              <LiveTimeAgo date={workflow.created_at} prefix="Started " />
            </span>
            <button onClick={() => fetch(`/api/workflow/${workflow.workflow_id}/hr`, { method: 'POST' })} className="text-[11px] bg-primaryGreen text-appShell px-3 py-1 font-bold rounded-badge hover:bg-greenHover transition-colors">Post to HR System</button>
          </div>

        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
         <div className="flex justify-between items-end mb-2">
           <span className="text-[13px] font-semibold text-textPrimary uppercase tracking-wide">Workflow Progress</span>
           <span className="text-[12px] text-textSecondary">Step {workflow.current_step} of {workflow.total_steps} — {Math.round((workflow.current_step/workflow.total_steps)*100)}%</span>
         </div>
         <div className="w-full h-2 bg-dividerLine rounded-full overflow-hidden">
           <div className="h-full bg-primaryGreen transition-all duration-500 ease-out" style={{ width: `${(workflow.current_step/workflow.total_steps)*100}%` }} />
         </div>
      </div>

      <MetricCards entries={entries} isComplete={isComplete} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Step Tracker Panel */}
        <div className="w-full">
           <div className="flex items-center justify-between mb-3 px-1">
             <span className="text-[13px] font-semibold text-textPrimary uppercase tracking-wide">Execution Steps</span>
           </div>
           <StepTracker entries={entries} />
        </div>

        {/* Live Audit Stream */}
        <div className="w-full lg:sticky lg:top-[80px]">
           <AuditTable entries={entries} />
        </div>
      </div>
      
    </div>
  );
}
