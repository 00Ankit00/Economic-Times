import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtitle?: React.ReactNode;
  trend?: { direction: 'up'|'down'; text: string };
  icon?: LucideIcon;
  isPulsing?: boolean;
  onClick?: () => void;
  className?: string;
}

export function MetricCard({ label, value, subtitle, trend, icon: Icon, isPulsing, onClick, className }: MetricCardProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "bg-cardSurface rounded-card px-6 py-5 flex flex-col justify-between group transition-colors duration-150",
        onClick && "cursor-pointer hover:bg-cardHover",
        className
      )}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-[11px] font-semibold text-textSecondary tracking-[0.06em] uppercase">
          {label}
        </span>
        {Icon && (
          <div className="text-textTertiary group-hover:text-textSecondary transition-colors">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      <div className="flex items-baseline gap-2">
        <span className={cn(
          "text-[28px] font-bold",
          isPulsing ? "text-primaryGreen" : "text-textPrimary"
        )}>
          {value}
        </span>
      </div>

      <div className="flex justify-between items-end mt-1 min-h-[18px]">
        {subtitle && (
          <span className="text-[12px] text-textSecondary">{subtitle}</span>
        )}
        {trend && (
          <span className={cn(
            "text-[12px] font-medium flex items-center gap-1",
            trend.direction === 'up' ? "text-primaryGreen" : "text-status-errorText"
          )}>
            {trend.direction === 'up' ? '▲' : '▼'} {trend.text}
          </span>
        )}
      </div>
    </div>
  );
}
