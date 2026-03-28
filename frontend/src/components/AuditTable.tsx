import { useEffect, useRef } from 'react';
import { AuditEntry } from '../types';
import { StatusBadge } from './StatusBadge';
import { cn } from '../lib/utils';
import { Avatar } from './Avatar';

interface AuditTableProps {
  entries: AuditEntry[];
}

export function AuditTable({ entries }: AuditTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div className="bg-cardSurface rounded-card border border-cardSurface shadow-sm overflow-hidden flex flex-col h-[440px]">
      <div className="px-5 py-3 border-b border-dividerLine bg-cardSurface flex items-center justify-between shrink-0">
        <span className="text-[14px] font-semibold text-textPrimary tracking-tight">Audit Trail</span>
      </div>
      
      <div ref={scrollRef} className="overflow-y-auto flex-1 custom-scrollbar">
        <table className="w-full text-left border-collapse text-[13px] text-textSecondary">
          <thead className="bg-[#111520] sticky top-0 z-10">
            <tr className="text-[11px] uppercase tracking-[0.06em] text-textTertiary font-semibold border-b border-dividerLine">
              <th className="px-5 py-3 w-[140px]">Timestamp</th>
              <th className="px-5 py-3 w-[140px]">Agent</th>
              <th className="px-5 py-3 min-w-[200px]">Action</th>
              <th className="px-5 py-3 w-[100px]">Confidence</th>
              <th className="px-5 py-3 w-[120px]">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dividerLine">
            {entries.map((entry, i) => (
              <tr 
                key={entry.id || i}
                className={cn(
                  "hover:bg-cardHover transition-colors h-[56px]",
                  entry.recovery_used === 1 ? "border-l-[4px] border-l-amber-500 border-opacity-100" : "border-l-[4px] border-l-transparent"
                )}
              >
                <td className="px-5 font-mono text-[11px] text-textTertiary">
                  {entry.created_at ? new Date(entry.created_at).toISOString().split('T')[1].substring(0,8) : ''}
                </td>
                <td className="px-5">
                  <div className="flex items-center gap-2">
                    <Avatar agentType={entry.agent_type} size="sm" />
                    <span className="font-medium text-textPrimary">{entry.agent_type}</span>
                  </div>
                </td>
                <td className="px-5">{entry.action_taken}</td>
                <td className="px-5">
                  {entry.confidence != null ? Math.round(entry.confidence * 100) + '%' : ''}
                </td>
                <td className="px-5">
                  <StatusBadge status={entry.status || 'unknown'} />
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-textTertiary italic">Awaiting events...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
