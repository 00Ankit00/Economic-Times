import { useEffect, useState, useRef } from 'react';
import { Pause, Play, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import { LogEntry } from '../types';

interface AuditStreamProps {
  workflowId: string;
  isRunning?: boolean;
}

export function AuditStream({ workflowId, isRunning }: AuditStreamProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [paused, setPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const r = await fetch(`/api/workflow/${workflowId}/logs`);
        if (r.ok) {
          const l = await r.json();
          setLogs(l.logs);
        }
      } catch (e) { console.error(e) }
    };
    fetchHistory();
    
    // Fallback polling for now since SSE is broken conceptually here
    const int = setInterval(fetchHistory, 2000);
    return () => clearInterval(int);
  }, [workflowId]);

  useEffect(() => {
    if (!paused && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, paused]);

  const getBorder = (type: string) => {
    if (type === 'error' || type === 'escalation') return 'border-l-[2px] border-status-errorText';
    if (type === 'retry' || type === 'fallback') return 'border-l-[2px] border-status-warningText';
    if (type === 'system') return 'border-l-[2px] border-textTertiary';
    return 'border-l-[2px] border-primaryGreen'; // Agent calls
  };

  const getAgentColor = (agent: string) => {
    const a = agent.toLowerCase();
    switch (a) {
      case 'orchestrator': return "text-agent-orchText";
      case 'retrieval':    return "text-agent-retText";
      case 'decision':     return "text-agent-decText";
      case 'action':       return "text-agent-actText";
      case 'verifier':     return "text-agent-verText";
      default:             return "text-textTertiary";
    }
  };

  return (
    <div className="bg-cardSurface rounded-card overflow-hidden border border-cardSurface shadow-sm flex flex-col h-[440px]">
      
      {/* Header */}
      <div className="px-5 py-3 border-b border-dividerLine bg-cardSurface flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className={cn("w-2 h-2 rounded-full", isRunning ? "bg-primaryGreen animate-pulse" : "bg-textTertiary")} />
          <span className="text-[14px] font-semibold text-textPrimary tracking-tight">Live Audit Stream</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPaused(!paused)} className="p-1.5 text-textSecondary hover:text-textPrimary hover:bg-cardHover rounded transition-colors" title={paused ? "Resume" : "Pause"}>
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <div className="w-[1px] h-4 bg-dividerLine mx-1" />
          <button className="text-[11px] font-medium text-textSecondary px-2 py-1 hover:text-textPrimary transition-colors flex items-center gap-1">
            Filter <span className="text-[8px]">▼</span>
          </button>
          <button className="text-[11px] font-medium text-textSecondary px-2 py-1 hover:text-textPrimary transition-colors flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* Stream Terminal */}
      <div ref={scrollRef} className="flex-1 bg-sideBg p-3 overflow-y-auto custom-scrollbar font-mono text-[12px] leading-relaxed relative">
        <div className="absolute top-0 right-3 p-1 px-2 border border-dividerLine bg-cardSurface text-textSecondary text-[10px] rounded hover:text-textPrimary cursor-pointer opacity-50 hover:opacity-100 transition-opacity">Copy JSON</div>
        {logs.map((log, i) => (
          <div key={i} className={cn("flex px-1.5 py-1.5 border-b border-dividerLine/50 gap-3 hover:bg-inputBg/50 transition-colors group animate-in slide-in-from-left-2 duration-300 fill-mode-both", getBorder(log.log_type))} style={{ animationDelay: `${Math.min(i*50, 500)}ms` }}>
            <span className="text-textTertiary min-w-[70px] shrink-0 text-[11px] pt-px">{new Date(log.created_at).toISOString().split('T')[1].substring(0,8)}</span>
            <span className={cn("shrink-0 font-bold uppercase tracking-wider text-[11px]", getAgentColor(log.agent_name))}>
               [{log.agent_name}]
            </span>
            <span className={cn("flex-1 text-[11.5px] break-words", log.log_type === 'error' ? "text-status-errorText" : "text-textSecondary group-hover:text-textPrimary")}>
              {log.action}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-textTertiary mt-4 text-center italic">Awaiting orchestration events...</div>
        )}
      </div>

    </div>
  );
}
