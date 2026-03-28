import { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  confirmWord?: string; // Optional word to type to confirm
}

export function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', confirmWord }: ConfirmModalProps) {
  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    if (isOpen) setInputVal('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
  };

  const isMatched = !confirmWord || inputVal === confirmWord;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 animate-in fade-in duration-200 p-4 backdrop-blur-sm">
      <div className="w-[440px] bg-cardSurface rounded-[16px] border border-dividerLine shadow-modal overflow-hidden animate-in slide-in-from-bottom-4 zoom-in-95 duration-200 p-6 flex items-start gap-4" onClick={e => e.stopPropagation()}>
        
        <div className="w-[48px] h-[48px] bg-status-warningBg rounded-full flex items-center justify-center shrink-0 mt-1">
          <AlertTriangle className="w-6 h-6 text-status-warningText" />
        </div>

        <div className="flex-1 w-full flex flex-col pt-1">
           <h2 className="text-[18px] font-semibold text-textPrimary mb-2 leading-none">{title}</h2>
           <p className="text-[14px] text-textSecondary leading-relaxed">{message}</p>

           {confirmWord && (
             <div className="mt-5">
               <label className="block text-[12px] font-medium text-textSecondary uppercase tracking-wider mb-2">Type "{confirmWord}" to confirm</label>
               <input 
                 autoFocus
                 value={inputVal}
                 onChange={(e) => setInputVal(e.target.value)}
                 className="w-full bg-inputBg border border-inputBorder rounded-input px-3 py-2 text-[14px] text-textPrimary placeholder:text-textTertiary focus:border-status-warningText outline-none font-mono"
                 placeholder={confirmWord}
               />
             </div>
           )}

           <div className="flex justify-end gap-3 mt-8">
             <button onClick={onClose} className="px-4 py-2 text-[13px] font-medium text-textSecondary hover:text-textPrimary bg-transparent transition-colors">
               Cancel
             </button>
             <button 
               onClick={handleConfirm}
               disabled={!isMatched}
               className={cn("px-5 py-2 text-[13px] font-semibold border rounded-base transition-colors",
                 isMatched 
                   ? "bg-transparent border-[#3d1414] text-status-errorText hover:bg-status-errorBg" 
                   : "bg-inputBg border-inputBorder text-textTertiary cursor-not-allowed"
               )}
             >
               {confirmText}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}
