import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { ShieldAlert, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface ToastContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast, onRemove: () => void }) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const start = Date.now();
    const duration = 4000;
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const styles = {
    success: { border: "border-l-primaryGreen", icon: CheckCircle2, color: "text-primaryGreen", bg: "bg-primaryGreen" },
    error:   { border: "border-l-status-errorText", icon: ShieldAlert, color: "text-status-errorText", bg: "bg-status-errorText" },
    warning: { border: "border-l-status-warningText", icon: AlertTriangle, color: "text-status-warningText", bg: "bg-status-warningText" },
    info:    { border: "border-l-[#3990d3]", icon: Info, color: "text-[#3990d3]", bg: "bg-[#3990d3]" }
  };

  const s = styles[toast.type];
  const Icon = s.icon;

  return (
    <div className={cn("w-[320px] bg-cardSurface border border-dividerLine rounded-card shadow-modal overflow-hidden pointer-events-auto border-l-[3px] animate-in slide-in-from-right-12 fade-in duration-200", s.border)}>
      <div className="p-3.5 flex items-start gap-3">
        <Icon className={cn("w-[18px] h-[18px] shrink-0", s.color)} />
        <div className="flex-1 min-w-0 pr-6">
          <p className="text-[13px] font-medium text-textPrimary leading-none mb-1">{toast.title}</p>
          <p className="text-[12px] text-textSecondary leading-snug">{toast.message}</p>
        </div>
        <button onClick={onRemove} className="absolute top-3.5 right-3 text-textTertiary hover:text-textPrimary transition-colors outline-none"><X className="w-3.5 h-3.5" /></button>
      </div>
      <div className="h-[2px] w-full bg-mainBg">
         <div className={cn("h-full", s.bg)} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
