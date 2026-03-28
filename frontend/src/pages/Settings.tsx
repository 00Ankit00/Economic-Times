import { useState } from 'react';
import { Save, ShieldAlert, Key, Database, Bell, RefreshCcw } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

export function Settings() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('api');
  const [loading, setLoading] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const tabs = [
    { id: 'api', label: 'API Configuration', icon: Key },
    { id: 'workflow', label: 'Workflow Config', icon: RefreshCcw },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data Management', icon: Database }
  ];

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast({ title: 'Settings Saved', message: 'Your configuration has been updated.', type: 'success' });
    }, 800);
  };

  const inputClass = "w-full max-w-md bg-inputBg border border-inputBorder rounded-input px-3.5 py-2.5 text-[14px] text-textPrimary placeholder:text-textTertiary focus:border-primaryGreen outline-none transition-colors h-[40px]";
  const labelClass = "block text-[13px] font-medium text-textSecondary mb-2";

  return (
    <div className="px-[32px] py-[28px] max-w-[1000px] mx-auto animate-in fade-in duration-300">
      
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[22px] font-semibold text-textPrimary">System Settings</h1>
        <button 
          onClick={handleSave} disabled={loading}
          className="flex items-center gap-2 bg-primaryGreen text-appShell px-4 py-2 rounded-base font-semibold text-[13px] hover:bg-greenHover active:scale-98 transition-all disabled:opacity-50"
        >
          {loading ? <div className="w-4 h-4 rounded-full border-2 border-appShell/30 border-t-appShell animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-dividerLine mb-8">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex items-center gap-2 px-5 py-3 text-[13px] font-medium border-b-[2px] transition-colors relative top-[1px]",
              activeTab === t.id 
                ? "border-primaryGreen text-textPrimary" 
                : "border-transparent text-textSecondary hover:text-textPrimary"
            )}
          >
             <t.icon className={cn("w-4 h-4", activeTab === t.id ? "text-primaryGreen" : "text-textTertiary")} /> {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-10 pb-20">
        
        {/* Generative AI Config */}
        {activeTab === 'api' && (
        <section>
          <h2 className="text-[15px] font-semibold text-textPrimary mb-5">Generative AI Models</h2>
          <div className="bg-cardSurface rounded-card px-6 py-6 space-y-6">
            <div>
              <label className={labelClass}>Master Orchestrator Model</label>
              <select className={cn(inputClass, "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010l5%205%205-5H7z%22%20fill%3D%22%234a4f66%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]")}>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro (Recommended)</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Action & Verifier Model</label>
              <select className={cn(inputClass, "appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010l5%205%205-5H7z%22%20fill%3D%22%234a4f66%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]")}>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Google AI Studio API Key</label>
              <div className="flex gap-3">
                <input type="password" defaultValue="••••••••••••••••••••••••" className={inputClass} />
                <button 
                  onClick={async () => {
                    setLoadingTest(true);
                    try {
                      const res = await fetch('/api/test/gemini', { method: 'POST' });
                      if (res.ok) {
                        addToast({ title: 'Connection Successful', message: 'API key is valid.', type: 'success' });
                      } else {
                        addToast({ title: 'Connection Failed', message: 'Invalid API key or network error.', type: 'error' });
                      }
                    } catch (e) {
                      addToast({ title: 'Connection Error', message: 'Unable to reach backend.', type: 'error' });
                    } finally {
                      setLoadingTest(false);
                    }
                  }} 
                  disabled={loadingTest}
                  className="bg-cardHover text-textPrimary px-4 py-2 rounded-base font-semibold text-[13px] hover:bg-inputBg transition-colors border border-inputBorder whitespace-nowrap"
                >
                  {loadingTest ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Workflow Configuration */}
        {activeTab === 'workflow' && (
        <section>
          <div className="flex justify-between items-end mb-5">
            <h2 className="text-[15px] font-semibold text-textPrimary">Autonomous Rules</h2>
          </div>
          <div className="bg-cardSurface rounded-card px-6 py-6 space-y-6">
            
            <div>
              <label className="flex justify-between max-w-md mb-2">
                <span className="text-[13px] font-medium text-textSecondary">Max Retry Attempts</span>
                <span className="text-[13px] font-mono text-primaryGreen font-medium">3</span>
              </label>
              <div className="relative max-w-md h-[4px] bg-dividerLine rounded-full mt-4 flex items-center">
                <div className="absolute left-0 top-0 h-full bg-primaryGreen w-[60%] rounded-full" />
                <div className="absolute left-[60%] -ml-2 w-4 h-4 bg-primaryGreen border-[2px] border-[#0d1017] rounded-full shadow cursor-grab active:cursor-grabbing" />
              </div>
              <p className="text-[11px] text-textTertiary mt-3">Number of times an agent will retry a failed tool call before escalating.</p>
            </div>

            <div className="pt-2 border-t border-dividerLine">
              <label className="flex items-center gap-3 cursor-pointer group pt-4">
                 <div className="w-4 h-4 rounded-[4px] border border-primaryGreen bg-primaryGreen flex items-center justify-center transition-colors">
                   <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L3.5 6.5L9 1" stroke="#0a0c10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </div>
                 <div className="flex flex-col">
                   <span className="text-[13px] font-medium text-textPrimary">Enable LLM Fallback Chain</span>
                   <span className="text-[11px] text-textSecondary">If Pro fails, route automatically to Flash</span>
                 </div>
              </label>
            </div>

          </div>
        </section>
        )}

        {/* Notifications */}
        {activeTab === 'notifications' && (
        <section>
          <h2 className="text-[15px] font-semibold text-textPrimary mb-5">Notifications</h2>
          <div className="bg-cardSurface rounded-card px-6 py-6 text-textSecondary text-[13px]">
            Notification settings are currently disabled.
          </div>
        </section>
        )}

        {/* Danger Zone / Data Management */}
        {activeTab === 'data' && (
        <section>
          <h2 className="text-[15px] font-semibold text-status-errorText mb-5 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Danger Zone
          </h2>
          <div className="bg-[rgba(232,84,84,0.05)] border border-[#3d1414] rounded-card px-6 py-6 flex sm:flex-row flex-col sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-[14px] font-medium text-textPrimary mb-1">Factory Reset Database</h3>
              <p className="text-[13px] text-textSecondary">Permanently delete all workflows, audit logs, and agent history.</p>
            </div>
            <button 
              onClick={() => setResetModalOpen(true)}
              className="px-4 py-2 border border-[#3d1414] text-status-errorText bg-transparent hover:bg-status-errorBg hover:border-status-errorText rounded-base font-medium text-[13px] transition-colors whitespace-nowrap"
            >
              Reset Data
            </button>
          </div>
        </section>
        )}

      </div>

      <ConfirmModal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={async () => {
          setResetModalOpen(false);
          try {
            const res = await fetch('/api/reset', { method: 'DELETE' });
            if (res.ok) {
              addToast({ title: 'System Reset', message: 'All demo data has been purged.', type: 'error' });
            } else {
               addToast({ title: 'Reset Failed', message: 'Failed to purge data.', type: 'error' });
            }
          } catch (e) {
             addToast({ title: 'Error', message: 'Network error.', type: 'error' });
          }
        }}
        title="Factory Reset Environment?"
        message="This action will permanently delete all running workflows, historical audit logs, and agent statistics. THIS CANNOT BE UNDONE."
        confirmText="Delete All Data"
        confirmWord="RESET"
      />
    </div>
  );
}
