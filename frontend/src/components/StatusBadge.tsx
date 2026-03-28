import { cn } from '../lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
  isLarge?: boolean;
}

export function StatusBadge({ status, className, isLarge = false }: StatusBadgeProps) {
  const s = status.toLowerCase();
  
  let bgClass = "bg-status-pendingBg text-status-pendingText";
  if (s === 'running' || s === 'active') bgClass = "bg-status-successBg text-primaryGreen";
  if (s === 'complete' || s === 'success') bgClass = "bg-status-successBg text-status-successTextGlow";
  if (s === 'retry') bgClass = "bg-status-warningBg text-status-warningText";
  if (s === 'fallback') bgClass = "bg-status-fallbackBg text-status-fallbackText";
  if (s === 'failed') bgClass = "bg-status-errorBg text-status-errorText";
  if (s === 'escalated') bgClass = "bg-status-errorBg text-status-errorText font-bold";

  return (
    <span className={cn(
      "inline-flex items-center justify-center font-semibold rounded-[6px] tracking-[0.04em] uppercase whitespace-nowrap",
      isLarge ? "text-[12px] px-3 py-1" : "text-[11px] px-[10px] py-1",
      bgClass,
      className
    )}>
      {status}
    </span>
  );
}
