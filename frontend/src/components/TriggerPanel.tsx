import { useState } from 'react';

export function TriggerPanel({ onStart }: { onStart: (id: string) => void }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/workflow/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (res.ok && json.workflow_id) {
        onStart(json.workflow_id);
        (e.target as HTMLFormElement).reset();
      } else {
        alert(json.error || 'Failed to start workflow');
      }
    } catch (err) {
      console.error(err);
      alert('Error starting workflow');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[#fde403] rounded-[32px] p-8 flex flex-col justify-center text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
      
      <span className="material-symbols-outlined text-4xl text-[#5c5200] mb-2" style={{fontVariationSettings: "'FILL' 1"}}>rocket_launch</span>
      <h4 className="text-[#5c5200] font-black text-2xl mb-1">Initialize Agent</h4>
      <p className="text-[#5c5200]/70 text-xs mb-6 font-bold tracking-tight">Deploy new neural sequence.</p>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full max-w-sm mx-auto z-10 text-left">
        <input required name="employee_name" className="w-full bg-white/40 border-none rounded-2xl focus:ring-4 focus:ring-white/60 text-[#5c5200] placeholder:text-[#5c5200]/50 px-4 py-3 text-sm font-bold" placeholder="Subject Name" type="text"/>
        <select required name="employee_role" className="w-full bg-white/40 border-none rounded-2xl focus:ring-4 focus:ring-white/60 text-[#5c5200] px-4 py-3 text-sm font-bold appearance-none cursor-pointer">
          <option value="Software Engineer">Neural Architect</option>
          <option value="Product Manager">System Auditor</option>
          <option value="HR Specialist">Data Harvester</option>
        </select>
        <div className="flex gap-3">
          <input required name="department" className="w-1/2 bg-white/40 border-none rounded-2xl focus:ring-4 focus:ring-white/60 text-[#5c5200] placeholder:text-[#5c5200]/50 px-4 py-3 text-sm font-bold" placeholder="Sector" type="text"/>
          <input required name="start_date" className="w-1/2 bg-white/40 border-none rounded-2xl focus:ring-4 focus:ring-white/60 text-[#5c5200] px-4 py-3 text-sm font-bold [color-scheme:light]" type="date"/>
        </div>
        <input required name="manager" className="w-full bg-white/40 border-none rounded-2xl focus:ring-4 focus:ring-white/60 text-[#5c5200] placeholder:text-[#5c5200]/50 px-4 py-3 text-sm font-bold" placeholder="Manager ID" type="text"/>
        
        <button disabled={loading} type="submit" className="mt-2 bg-[#0e0e12] text-white w-full py-4 rounded-full font-black uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-xl disabled:opacity-50">
          {loading ? 'Initializing...' : 'Begin Sequence'}
        </button>
      </form>
    </div>
  );
}
