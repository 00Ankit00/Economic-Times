import { cn } from '../lib/utils';

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-base animate-shimmer", className)} />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-cardSurface rounded-card p-5 animate-shimmer h-[120px] w-full" />
  );
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center px-4 py-3 border-b border-dividerLine space-x-4">
      <div className="w-8 h-8 rounded-full animate-shimmer shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 animate-shimmer rounded w-3/4" />
        <div className="h-3 animate-shimmer rounded w-1/2" />
      </div>
      <div className="w-24 h-6 animate-shimmer rounded" />
      <div className="w-16 h-8 animate-shimmer rounded" />
    </div>
  );
}
