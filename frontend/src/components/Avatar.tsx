import { cn } from '../lib/utils';

interface AvatarProps {
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  agentType?: string;
  className?: string;
  isActive?: boolean;
}

export function Avatar({ name, size = 'md', agentType, isActive = false, className }: AvatarProps) {
  const getInitials = (n: string) => {
    const parts = n.split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return n.substring(0, 2).toUpperCase();
  };

  const sizes = {
    sm: 'w-7 h-7 text-[11px]',  // 28px
    md: 'w-8 h-8 text-[12px]',  // 32px
    lg: 'w-10 h-10 text-[14px]',// 40px
    xl: 'w-14 h-14 text-[18px]' // 56px
  };

  let bgClass = "bg-cardHover text-textSecondary"; // Default

  if (agentType) {
    const a = agentType.toLowerCase();
    switch (a) {
      case 'orchestrator': bgClass = "bg-agent-orchBg text-agent-orchText"; break;
      case 'retrieval':    bgClass = "bg-agent-retBg text-agent-retText"; break;
      case 'decision':     bgClass = "bg-agent-decBg text-agent-decText"; break;
      case 'action':       bgClass = "bg-agent-actBg text-agent-actText"; break;
      case 'verifier':     bgClass = "bg-agent-verBg text-agent-verText"; break;
      default:             bgClass = "bg-cardHover text-textTertiary";
    }
  }

  return (
    <div className={cn(
      "rounded-full flex items-center justify-center font-semibold shrink-0 transition-all",
      sizes[size],
      bgClass,
      isActive && "border-[2px] border-primaryGreen",
      className
    )}>
      {agentType ? agentType.substring(0,2).toUpperCase() : (name ? getInitials(name) : '??')}
    </div>
  );
}
