import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Hexagon, ChevronDown, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';

interface NewWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewWorkflowModal({ isOpen, onClose }: NewWorkflowModalProps) {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', role: '', department: '', startDate: '', manager: '',
    location: 'Remote', employmentType: 'Full-time', priority: 'Normal',
    welcomeMessage: '', equipment: [] as string[]
  });

  useEffect(() => {
    const handleDemo = () => {
      setFormData({
        name: 'John Doe', role: 'Product Manager', department: 'Product', startDate: '2026-06-01', manager: 'Sarah Jenkins',
        location: 'Remote', employmentType: 'Full-time', priority: 'High',
        welcomeMessage: 'Welcome to the team!', equipment: ['MacBook Pro 16"']
      });
    };
    window.addEventListener('demo-workflow', handleDemo);
    return () => window.removeEventListener('demo-workflow', handleDemo);
  }, []);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.role || !formData.startDate) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/workflow/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_name: formData.name,
          employee_role: formData.role,
          department: formData.department || 'General',
          start_date: formData.startDate,
          manager: formData.manager || 'Unassigned'
        })
      });
      if (res.ok) {
        const data = await res.json();
        addToast({ title: 'Success', message: 'Workflow started successfully!', type: 'success' });
        onClose();
        navigate(`/workflow/${data.workflow_id}`);
      }
    } catch (err) {
      console.error(err);
      addToast({ title: 'Error', message: 'Failed to start workflow', type: 'error' });
    }
    setLoading(false);
  };

  const inputClass = "w-full bg-inputBg border border-inputBorder rounded-input px-3.5 py-2.5 text-[14px] text-textPrimary placeholder:text-textTertiary focus:border-primaryGreen focus:ring-[3px] focus:ring-primaryGreen/10 transition-shadow outline-none h-[40px]";
  const labelClass = "block text-[12px] font-medium text-textSecondary mb-[6px]";
  
  const priorities = ['Normal', 'High', 'Urgent'];
  const getPriorityColors = (p: string, isSelected: boolean) => {
    if (!isSelected) return "border-inputBorder bg-cardHover text-textSecondary";
    if (p === 'Normal') return "border-inputBorder bg-cardHover text-textPrimary";
    if (p === 'High') return "border-status-warningText bg-status-warningBg text-status-warningText";
    return "border-status-errorText bg-status-errorBg text-status-errorText"; // Urgent
  };

  const equipOptions = ['MacBook Pro 16"', 'Monitor 27"', 'Keyboard & Mouse', 'Company Mobile'];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 animate-in fade-in duration-200 backdrop-blur-sm p-4">
      <div 
        className="w-full max-w-[560px] bg-cardSurface rounded-[16px] border border-dividerLine shadow-modal flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-4 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start px-6 py-5 border-b border-dividerLine shrink-0 pb-4">
          <div className="flex gap-3">
             <div className="mt-1">
               <Hexagon className="w-5 h-5 text-primaryGreen fill-primaryGreen" />
             </div>
             <div>
               <h2 className="text-[18px] font-semibold text-textPrimary leading-none mb-1.5">Start Employee Onboarding</h2>
               <p className="text-[13px] text-textSecondary">All 7 steps handled autonomously by AI agents</p>
             </div>
          </div>
          <button onClick={onClose} className="p-1 text-textTertiary hover:text-textPrimary hover:bg-cardHover rounded-base transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <form id="new-wf-form" onSubmit={handleSubmit} className="space-y-5">
            
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Employee Full Name <span className="text-status-errorText">*</span></label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputClass} placeholder="e.g. Priya Sharma" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Job Role <span className="text-status-errorText">*</span></label>
                  <select required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className={cn(inputClass, "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010l5%205%205-5H7z%22%20fill%3D%22%234a4f66%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]")}>
                    <option value="" disabled>Select role</option>
                    <option value="Senior Engineer">Senior Engineer</option>
                    <option value="Product Manager">Product Manager</option>
                    <option value="Marketing Lead">Marketing Lead</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Department</label>
                  <select value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className={cn(inputClass, "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010l5%205%205-5H7z%22%20fill%3D%22%234a4f66%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]")}>
                    <option value="">Auto-assign via role</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Product">Product</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Start Date <span className="text-status-errorText">*</span></label>
                  <input required type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className={cn(inputClass, "[color-scheme:dark]")} />
                </div>
                <div>
                  <label className={labelClass}>Direct Manager</label>
                  <input value={formData.manager} onChange={e => setFormData({...formData, manager: e.target.value})} className={inputClass} placeholder="Manager name" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Work Location</label>
                  <select value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className={cn(inputClass, "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010l5%205%205-5H7z%22%20fill%3D%22%234a4f66%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]")}>
                    <option>Remote</option>
                    <option>New York HQ</option>
                    <option>London Office</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Employment Type</label>
                  <div className="flex gap-2">
                    {['Full-time', 'Contract'].map(type => (
                      <button 
                        key={type} type="button" 
                        onClick={() => setFormData({...formData, employmentType: type})}
                         className={cn("flex-1 text-[13px] py-[7px] border rounded-badge font-medium transition-colors", 
                           formData.employmentType === type ? "border-primaryGreen bg-status-successBg text-primaryGreen" : "border-inputBorder bg-transparent text-textSecondary"
                         )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                 <label className={labelClass}>Priority Level</label>
                 <div className="flex gap-2">
                    {priorities.map(p => {
                      const sel = formData.priority === p;
                      return (
                        <button key={p} type="button" onClick={() => setFormData({...formData, priority: p})}
                          className={cn("flex-1 text-[13px] py-[7px] border rounded-badge font-medium transition-colors", getPriorityColors(p, sel))}
                        >
                          {p}
                        </button>
                      );
                    })}
                 </div>
              </div>
            </div>

            {/* Advanced Toggle */}
            <div className="pt-2">
              <button type="button" onClick={() => setAdvancedOpen(!advancedOpen)} className="w-full flex justify-between items-center bg-mainBg rounded-base px-4 py-3 text-textSecondary text-[13px] hover:text-textPrimary transition-colors outline-none">
                <span className="font-medium">Advanced Options</span>
                <ChevronDown className={cn("w-4 h-4 transition-transform", advancedOpen && "rotate-180")} />
              </button>

              {advancedOpen && (
                <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                  <div>
                    <label className={labelClass}>Custom Welcome Message</label>
                    <textarea 
                      value={formData.welcomeMessage} onChange={e => setFormData({...formData, welcomeMessage: e.target.value})}
                      rows={3} maxLength={500}
                      className={cn(inputClass, "h-auto py-2.5 resize-y")}
                      placeholder="Write a personal note for the welcome email..."
                    />
                    <div className="text-right mt-1.5 text-[11px] text-textTertiary font-mono">
                      {formData.welcomeMessage.length} / 500
                    </div>
                  </div>
                  
                  <div>
                    <label className={labelClass}>Provision Equipment <span className="font-normal text-textTertiary ml-1">(Optional)</span></label>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {equipOptions.map(eq => {
                        const checked = formData.equipment.includes(eq);
                        return (
                          <label key={eq} className="flex items-center gap-3 cursor-pointer group">
                             <div className={cn("w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors", 
                               checked ? "bg-primaryGreen border-primaryGreen" : "bg-transparent border-inputBorder group-hover:border-textTertiary"
                             )}>
                               {checked && <Check className="w-3 h-3 text-appShell stroke-[3]" />}
                             </div>
                             <span className="text-[13px] text-textSecondary group-hover:text-textPrimary transition-colors">{eq}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-dividerLine bg-mainBg rounded-b-[16px] flex justify-between items-center shrink-0">
          <span className="text-[11px] text-textTertiary">* Required fields</span>
          <div className="flex items-center gap-3">
            <button onClick={onClose} type="button" className="text-[13px] text-textSecondary hover:text-textPrimary bg-transparent px-4 py-2 font-medium">Cancel</button>
            <button type="button" className="text-[13px] text-textSecondary hover:text-textPrimary border border-inputBorder rounded-base px-4 py-2 font-medium bg-transparent hover:bg-cardSurface transition-colors">Save Draft</button>
            <button 
              form="new-wf-form" type="submit" disabled={loading}
              className="text-[14px] bg-primaryGreen text-appShell font-semibold px-5 py-2 rounded-base hover:bg-greenHover active:scale-98 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? <div className="w-4 h-4 rounded-full border-2 border-appShell/30 border-t-appShell animate-spin" /> : "Start Onboarding →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
