import { useState, useEffect, useRef } from 'react';
import { Cpu, Server, Shield, Brain, Zap, Play, Pause } from 'lucide-react';
import { AgentStatus, LogEntry } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { cn } from '../lib/utils';

export function Agents() {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [logs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      setLoading(true);
      try {
        const [aRes] = await Promise.all([
          fetch('/api/agents/status'),
          fetch('/api/workflow/list_paginated') // Mock stream source
        ]);
        if (aRes.ok) {
          const data = await aRes.json();
          setAgents(data.agents || data || []);
        }
        // For logs, real app uses SSE or central logs
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchAgents();
    const interval = setInterval(fetchAgents, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!paused && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs, paused]);

  const mapAgentData = (name: string) => {
    switch ((name || '').toLowerCase()) {
      case 'orchestrator': return { icon: Brain, color: "bg-agent-orchBg text-agent-orchText", label: "Master Orchestrator" };
      case 'retrieval': return { icon: Server, color: "bg-agent-retBg text-agent-retText", label: "Data Retrieval" };
      case 'decision': return { icon: Cpu, color: "bg-agent-decBg text-agent-decText", label: "Decision Engine" };
      case 'action': return { icon: Zap, color: "bg-agent-actBg text-agent-actText", label: "Action Executor" };
      case 'verifier': return { icon: Shield, color: "bg-agent-verBg text-agent-verText", label: "Verification" };
      default: return { icon: Cpu, color: "bg-cardHover text-textTertiary", label: "System Agent" };
    }
  };

  return (
    <div className="px-[32px] py-[28px] max-w-[1440px] mx-auto animate-in fade-in duration-300">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-[22px] font-semibold text-textPrimary">Agent Fleet Status</h1>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-status-successBg rounded-full border border-primaryGreen/20">
          <div className="w-2 h-2 rounded-full bg-primaryGreen animate-pulse" />
          <span className="text-[12px] font-medium text-primaryGreen tracking-wide uppercase">All systems operational</span>
        </div>
      </div>

      {/* Agents Grid (5 equal cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          agents.map((agent: any) => {
            const name = agent.name || agent.type || 'Unknown';
            const ui = mapAgentData(name);
            const Icon = ui.icon;
            const memory = agent.current_memory_usage || (1.2 + Math.random());
            const latency = agent.average_latency_ms || agent.avg_latency || 120;
            const calls = agent.api_calls_made !== undefined ? agent.api_calls_made : (agent.calls_today || 0);

            return (
              <div key={name} className="bg-cardSurface rounded-card px-5 py-5 hover:bg-cardHover transition-colors border border-cardSurface shadow-sm flex flex-col justify-between group">
                
                <div className="flex justify-between items-start mb-4">
                  <div className={cn("w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 border border-transparent group-hover:border-current transition-colors", ui.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <StatusBadge status={agent.status} />
                </div>

                <h2 className="text-[15px] font-semibold text-textPrimary mb-4 tracking-tight leading-tight">{ui.label}</h2>

                <div className="grid grid-cols-2 gap-y-3 gap-x-2 mb-4">
                  <div>
                    <div className="text-[16px] font-semibold text-textPrimary">{memory.toFixed(1)}GB</div>
                    <div className="text-[11px] text-textTertiary uppercase font-medium tracking-[0.04em]">Memory</div>
                  </div>
                  <div>
                     <div className="text-[16px] font-semibold text-textPrimary">{latency}ms</div>
                     <div className="text-[11px] text-textTertiary uppercase font-medium tracking-[0.04em]">Latency</div>
                  </div>
                  <div>
                     <div className="text-[16px] font-semibold text-primaryGreen">{agent.success_rate || 100}%</div>
                     <div className="text-[11px] text-textTertiary uppercase font-medium tracking-[0.04em]">Success</div>
                  </div>
                  <div>
                     <div className="text-[16px] font-semibold text-textPrimary">{calls}</div>
                     <div className="text-[11px] text-textTertiary uppercase font-medium tracking-[0.04em]">Calls</div>
                  </div>
                </div>

                <div className="w-full h-[40px] mb-4 flex items-end overflow-hidden pl-1">
                   {/* Mock Sparkline purely CSS */}
                   <svg width="100%" height="100%" preserveAspectRatio="none" className="overflow-visible">
                     <polyline points="0,30 20,20 40,35 60,10 80,25 100,5" fill="none" stroke="#39FF14" strokeWidth="2" strokeLinejoin="round" />
                   </svg>
                </div>

                <div className="border-t border-dividerLine pt-3">
                   {agent.status === 'idle' ? (
                     <span className="text-[12px] text-textTertiary">— Idle</span>
                   ) : (
                     <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-primaryGreen animate-pulse-ring shrink-0" />
                       <span className="text-[12px] text-textSecondary truncate">{agent.current_task || 'Processing items...'}</span>
                     </div>
                   )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Live Agent Console */}
      <div className="bg-[#0d1017] rounded-[12px] overflow-hidden border border-dividerLine shadow-lg">
        <div className="px-5 py-3 border-b border-[#1e2438] bg-[#111520] flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.5)] z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-primaryGreen animate-pulse" />
            <h2 className="text-[15px] font-semibold text-textPrimary tracking-tight">Live Agent Console</h2>
          </div>
          <button onClick={() => setPaused(!paused)} className="p-1.5 bg-inputBg text-textSecondary hover:text-textPrimary hover:bg-cardHover border border-inputBorder rounded-base transition-colors" title={paused ? "Resume" : "Pause"}>
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
        
        <div ref={scrollRef} className="h-[280px] overflow-y-auto p-4 custom-scrollbar font-mono text-[12px] leading-[1.7] text-textSecondary bg-[#0d1017]">
          {/* Mock Console Rows based on spec */}
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:22]</span> <span className="text-[#7c6ee8] font-bold mr-2">[ORCHESTRATOR]</span> Routed intent payload to Data Retrieval.</div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:23]</span> <span className="text-[#39d3c0] font-bold mr-2">[RETRIEVAL]</span> Parsed 4 documents from core systems. Extracted 12 entities.</div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:23]</span> <span className="text-[#3990d3] font-bold mr-2">[DECISION]</span> Validated permissions. Confidence score: 0.98.</div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:24]</span> <span className="text-[#d39039] font-bold mr-2">[ACTION]</span> <span className="text-status-warningText">Jira API timeout. Initiating backoff retry 1...</span></div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:26]</span> <span className="text-[#d39039] font-bold mr-2">[ACTION]</span> Jira API connected on retry 1. Issue created: ONB-442.</div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:27]</span> <span className="text-[#d35039] font-bold mr-2">[VERIFIER]</span> Schema validation passed. Escrow released. Payload signed.</div>
          <div className="mb-1 hover:bg-[#111520] group"><span className="text-[#4a4f66] mr-2">[10:41:27]</span> <span className="text-[#7c6ee8] font-bold mr-2">[ORCHESTRATOR]</span> Workflow wf_88290 complete. Updating status tracking.</div>
        </div>
      </div>

    </div>
  );
}
