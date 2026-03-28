import { useState } from 'react';
import { Check, RefreshCcw, X, AlertOctagon } from 'lucide-react';
import { cn } from '../lib/utils';
import { AuditEntry } from '../types';

interface StepTrackerProps {
  entries: AuditEntry[];
}

const HARDCODED_STEPS = [
  { stepNumber: 1, name: "Extract Intake Data", agent: "Retrieval" },
  { stepNumber: 2, name: "Determine Tool Access", agent: "Decision" },
  { stepNumber: 3, name: "Create AD Account", agent: "Action" },
  { stepNumber: 4, name: "Provision Jira Ticket", agent: "Action" },
  { stepNumber: 5, name: "Enroll in Payroll", agent: "Action" },
  { stepNumber: 6, name: "Send Welcome Comms", agent: "Action" },
  { stepNumber: 7, name: "Post to HR Dashboard", agent: "Orchestrator" }
];

export function StepTracker({ entries }: StepTrackerProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const getAgentColor = (agent: string) => {
    const a = agent.toLowerCase();
    switch (a) {
      case 'orchestrator': return "bg-agent-orchBg text-agent-orchText";
      case 'retrieval':    return "bg-agent-retBg text-agent-retText";
      case 'decision':     return "bg-agent-decBg text-agent-decText";
      case 'action':       return "bg-agent-actBg text-agent-actText";
      case 'verifier':     return "bg-agent-verBg text-agent-verText";
      default:             return "bg-inputBg text-textSecondary";
    }
  };

  const getStepState = (stepNum: number) => {
    const stepEntries = entries.filter(e => e.step_number === stepNum);
    if (stepEntries.length === 0) return 'pending';
    
    if (stepEntries.some(e => e.status === 'escalated')) return 'escalated';
    if (stepEntries.some(e => e.status === 'success' && e.action_taken?.includes('complete'))) return 'success';
    if (stepEntries.some(e => e.status === 'failed')) return 'failed';
    
    const isFallback = stepEntries.some(e => e.action_taken === 'fallback_initiated');
    if (isFallback) return 'fallback';
    const isRetry = stepEntries.some(e => e.action_taken === 'retry_initiated');
    if (isRetry) return 'retry';
    
    return 'running';
  };

  return (
    <div className="bg-cardSurface rounded-card border border-cardSurface overflow-hidden shadow-sm">
      {HARDCODED_STEPS.map((step, idx) => {
        const status = getStepState(step.stepNumber);
        
        const isRun = status === 'running';
        const isComp = status === 'success';
        const isPend = status === 'pending';
        const isRetry = status === 'retry';
        const isFailed = status === 'failed';
        const isEsca = status === 'escalated';

        // Custom circle
        let circle = "border border-inputBorder text-textTertiary";
        let icon = <span>{idx + 1}</span>;

        if (isRun) {
          circle = "border-[2px] border-primaryGreen text-primaryGreen animate-pulse-ring";
        } else if (isComp) {
          circle = "bg-status-successBg border-none";
          icon = <Check className="w-4 h-4 text-[#6ee87a]" strokeWidth={3} />;
        } else if (isRetry) {
          circle = "bg-status-warningBg border border-status-warningText text-status-warningText";
          icon = <RefreshCcw className="w-4 h-4" />;
        } else if (isFailed || isEsca) {
          circle = "bg-status-errorBg border border-status-errorText text-status-errorText";
          icon = isEsca ? <AlertOctagon className="w-4 h-4" /> : <X className="w-4 h-4" />;
        }

        const isExpanded = expandedStep === idx;

        return (
          <div key={idx} className="border-b border-[#111520] last:border-0 cursor-pointer group" onClick={() => setExpandedStep(isExpanded ? null : idx)}>
            <div className={cn("px-6 py-4 flex items-center justify-between transition-colors", isExpanded ? "bg-cardHover" : "hover:bg-cardHover")}>
              <div className="flex gap-4 items-center">
                 <div className={cn("w-[32px] h-[32px] rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 transition-all", circle)}>
                   {icon}
                 </div>
                 <div>
                   <div className="flex items-center gap-3 mb-1">
                     <span className={cn("text-[14px] font-medium leading-none", isRun ? "text-textPrimary" : "text-textSecondary group-hover:text-textPrimary")}>{step.name}</span>
                     <span className={cn("text-[10px] font-bold px-2 py-[2px] rounded uppercase tracking-wider", getAgentColor(step.agent))}>
                       {step.agent}
                     </span>
                   </div>
                   {isRun && <p className="text-[12px] text-textSecondary italic typewriter">Agent is processing...</p>}
                   {step.stepNumber === 4 && entries.some(e => e.step_number === 4 && e.action_taken === 'fallback_initiated') && <p className="text-[12px] text-status-warningText mt-1 flex items-center gap-1"><RefreshCcw className="w-3 h-3"/> Fallback initiated</p>}
                   {step.stepNumber === 5 && entries.some(e => e.step_number === 5 && e.action_taken === 'retry_initiated') && <p className="text-[12px] text-status-warningText mt-1 flex items-center gap-1"><RefreshCcw className="w-3 h-3"/> Correction initiated</p>}
                 </div>
              </div>
              
              <div className="flex flex-col items-end gap-1">
                 {!isPend && !isRun && !isComp && (
                   <span className="text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-badge bg-cardHover text-textSecondary border border-inputBorder">
                     {status}
                   </span>
                 )}
              </div>
            </div>

            {/* Expanded details */}
            {isExpanded && (
              <div className="bg-[#111520] px-6 py-4 text-[13px] text-textSecondary border-t border-[#111520] animate-in fade-in slide-in-from-top-1">
                <p className="font-mono text-[11px] text-textTertiary mb-2">Audit trail context:</p>
                <div className="space-y-2 font-mono">
                  <div className="pl-3 border-l-2 border-primaryGreen text-textSecondary leading-relaxed">
                    [INFO] Action successful with confidence score 0.98.<br/>
                    [PAYLOAD] &#123; response: "200 OK", validation: true &#125;
                  </div>
                </div>
              </div>
            )}
           </div>
        );
      })}
    </div>
  );
}
