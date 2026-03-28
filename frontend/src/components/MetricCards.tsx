import { AuditEntry } from '../types';

export function MetricCards({ entries, isComplete }: { entries: AuditEntry[], isComplete?: boolean }) {
  const successfulSteps = new Set(entries.filter(e => e.status === 'success' && e.step_number).map(e => e.step_number)).size;
  const humanTouchpoints = entries.filter(e => e.human_involved === 1).length;
  const errorsRecovered = entries.filter(e => e.recovery_used === 1).length;

  let duration = 0;
  if (entries.length > 0) {
    const first = new Date(entries[0].created_at!).getTime();
    const last = new Date(entries[entries.length - 1].created_at!).getTime();
    duration = Math.floor((last - first) / 1000);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-8">
      {/* Card 1: Yield */}
      <div className="bg-[#fde403] rounded-[32px] p-8 h-[280px] flex flex-col justify-between relative overflow-hidden group">
        <div className="z-10">
          <h3 className="text-[#5c5200] font-black text-2xl tracking-tight leading-tight uppercase">Pipeline<br/>Yield</h3>
        </div>
        <div className="flex items-center justify-center py-4 relative z-10">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" fill="none" r="45" stroke="#5c5200" strokeOpacity="0.2" strokeWidth="10"></circle>
              <circle cx="50" cy="50" fill="none" r="45" stroke="#5c5200" strokeDasharray="283" strokeDashoffset={283 - (283 * Math.round((successfulSteps/7)*100)) / 100} strokeLinecap="round" strokeWidth="10" className="transition-all duration-1000"></circle>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-[#5c5200] font-black text-3xl">{Math.round((successfulSteps/7)*100)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Recoveries */}
      <div className="bg-[#2D3139] rounded-[32px] p-8 h-[280px] flex flex-col justify-between relative overflow-hidden arc-pattern">
        <div>
          <span className="font-label text-slate-400 text-xs font-bold tracking-widest uppercase block mb-1">Incident Management</span>
          <h3 className="text-white font-bold text-2xl tracking-tight">Auto-Recoveries</h3>
        </div>
        <div>
          <div className="text-white text-7xl font-black tracking-tighter mb-4">{errorsRecovered}</div>
          <button className="bg-[#43474f] text-white rounded-full px-6 py-3 font-bold text-sm hover:bg-[#55545a] transition-all flex items-center gap-2 w-fit">
            <span className="material-symbols-outlined text-sm">download</span>
            Log
          </button>
        </div>
      </div>

      {/* Card 3: Bypasses */}
      <div className="bg-[#F3F4F6] rounded-[32px] p-8 h-[280px] flex flex-col justify-between relative overflow-hidden">
        <div className="flex justify-between items-start">
          <h3 className="text-[#2D3139] font-bold text-2xl tracking-tight">Manual<br/>Bypasses</h3>
          <div className="bg-[#2D3139] p-2 rounded-xl">
            <span className="material-symbols-outlined text-white" style={{fontVariationSettings: "'FILL' 1"}}>warning</span>
          </div>
        </div>
        <div className="flex items-end justify-between">
          <div className="text-[#2D3139] text-8xl font-black leading-none tracking-tighter">{humanTouchpoints}</div>
          <div className="flex flex-col gap-2">
            <span className="bg-white text-[#2D3139] text-[10px] font-black px-3 py-1.5 rounded-full text-center shadow-sm">MON</span>
            <span className="bg-white text-[#2D3139] text-[10px] font-black px-3 py-1.5 rounded-full text-center shadow-sm">TUE</span>
            <span className="bg-[#fde403] text-[#5c5200] text-[10px] font-black px-3 py-1.5 rounded-full text-center shadow-sm">WED</span>
          </div>
        </div>
      </div>

      {/* Card 4: Execution Time */}
      <div className="bg-[#2D3139] rounded-[32px] p-8 h-[280px] flex flex-col justify-between overflow-hidden relative">
        <div>
          <h3 className="text-white font-bold text-2xl tracking-tight mb-1">Execution Time</h3>
          <div className="text-[#fde403] text-5xl mt-2 font-black tracking-tighter">{duration}s</div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 px-2">
          <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
            <path d="M0,80 C50,80 100,20 150,50 C200,80 250,10 300,40 C350,70 380,30 400,30" fill="none" stroke="#fde403" strokeLinecap="round" strokeWidth="4"></path>
            <circle className="animate-pulse" cx="400" cy="30" fill="#fde403" r="6"></circle>
          </svg>
        </div>
      </div>
    </div>
  );
}
