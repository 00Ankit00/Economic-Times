import { useState, useEffect } from 'react';

export function formatTimeAgo(dateString: string | Date): string {
  const date = new Date(dateString);
  const diffInSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  
  if (diffInSeconds < 60) return 'just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${secs}s`;
}

export function LiveTimeAgo({ date, prefix = '' }: { date: string | Date | undefined, prefix?: string }) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!date) return;
    const update = () => setText(formatTimeAgo(date));
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [date]);

  if (!date) return null;
  return <>{prefix}{text}</>;
}

export function LiveDuration({ start, end, isRunning }: { start: string | Date | undefined, end?: string | Date | undefined, isRunning: boolean }) {
  const [text, setText] = useState('0m 0s');

  useEffect(() => {
    if (!start) return;
    const startDate = new Date(start).getTime();
    
    const update = () => {
      const endDate = (isRunning || !end) ? Date.now() : new Date(end).getTime();
      setText(formatDuration(endDate - startDate));
    };
    
    update();
    if (isRunning) {
      const interval = setInterval(update, 1000);
      return () => clearInterval(interval);
    }
  }, [start, end, isRunning]);

  if (!start) return null;
  return <>{text}</>;
}
