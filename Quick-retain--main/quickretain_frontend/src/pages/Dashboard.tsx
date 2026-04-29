import { useEffect, useState } from 'react';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, Users, Zap, Download, BrainCircuit, ArrowUpRight, Trophy } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useAppContext } from '../AppContext';

/* ── Base Mock Data ── */
const baseRetentionData = [
  { m: 'Jan', v: 78 }, { m: 'Feb', v: 80 }, { m: 'Mar', v: 82 },
  { m: 'Apr', v: 80 }, { m: 'May', v: 85 }, { m: 'Jun', v: 88 },
  { m: 'Jul', v: 87 }, { m: 'Aug', v: 90 },
];

const baseUserPie = [
  { name: 'Retained', value: 85 },
  { name: 'At-Risk',  value: 9 },
  { name: 'Churned',  value: 6 },
];

const PIE_COLORS = ['#22C55E', '#F59E0B', '#F87171'];

const activeCountTarget = 1420;

const topPerformers = [
  { name: 'Priya Sharma', ltv: '₹14,500', orders: 42, score: 98 },
  { name: 'Acme Foods Ltd', ltv: '₹42,000', orders: 124, score: 95 },
  { name: 'Rahul Mehta', ltv: '₹9,800', orders: 28, score: 88 },
];

/* ── Counter Hook ── */
function useCounter(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    let animationFrame: number;
    const fn = (ts: number) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      setVal(Math.round(prog * target));
      if (prog < 1) animationFrame = requestAnimationFrame(fn);
    };
    animationFrame = requestAnimationFrame(fn);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);
  return val;
}

/* ── Custom Pie Label ── */
const RADIAN = Math.PI / 180;
const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  if (percent < 0.05) return null;
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} className="font-sans font-bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function Dashboard() {
  const { filters } = useAppContext();
  
  // Dynamic filtered states based on AppContext
  const [retentionData, setRetentionData] = useState(baseRetentionData);
  const [userPie, setUserPie] = useState(baseUserPie);
  const [metrics, setMetrics] = useState({ ret: 84.5, churn: 15.5, users: activeCountTarget, rev: 12.4 });
  
  const activeCount = useCounter(metrics.users);

  // Apply filters effect (Mocking backend dynamic behavior)
  useEffect(() => {
    const is30 = filters.dateRange === 'Last 30 Days';
    const is7 = filters.dateRange === 'Last 7 Days';
    const isAtRisk = filters.segment === 'At-Risk';
    
    // Scale data artificially simply to prove filtering reactivity
    const scale = is7 ? 0.4 : is30 ? 1 : 2.5; 
    const riskFactor = isAtRisk ? 3 : 1;

    setMetrics({
      ret: isAtRisk ? 42.0 : 84.5 * (scale>1?1.1:1),
      churn: isAtRisk ? 58.0 : 15.5 * (scale>1?0.8:1),
      users: Math.floor(activeCountTarget * scale),
      rev: 12.4 * scale
    });

    setRetentionData(baseRetentionData.map(d => ({ ...d, v: Math.min(100, Math.max(0, isAtRisk ? d.v - 20 : d.v * (scale>1?1.1:1))) })));
    
    setUserPie([
      { name: 'Retained', value: isAtRisk ? 40 : 85 },
      { name: 'At-Risk',  value: isAtRisk ? 45 * riskFactor : 9 },
      { name: 'Churned',  value: isAtRisk ? 15 : 6 },
    ]);
  }, [filters]);

  // Chart Exporter
  const exportChart = async (id: string, filename: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff' });
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-dark mb-1 tracking-tight">Dashboard Overview</h1>
          <p className="text-text-muted text-sm flex items-center gap-2">
             Real-time intelligence based on <span className="bg-primary-light/20 text-primary-dark px-2 rounded-md font-semibold">{filters.dateRange}</span> in <span className="bg-primary-light/20 text-primary-dark px-2 rounded-md font-semibold">{filters.region}</span>
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="Retention Rate" value={`${metrics.ret.toFixed(1)}%`} progress={metrics.ret} since="+2.3%" color="var(--purple-dark)" tailwindColor="text-primary-dark" bg="bg-primary-dark/10" icon={<TrendingUp size={20}/>} />
        <KpiCard title="Churn Risk" value={`${metrics.churn.toFixed(1)}%`} progress={metrics.churn} since="-1.1%" color="var(--red)" tailwindColor="text-accent-red" bg="bg-accent-red/10" icon={<TrendingDown size={20}/>} />
        <KpiCard title="Active Users" value={activeCount.toLocaleString()} since="+4.0%" color="var(--green)" tailwindColor="text-accent-green" bg="bg-accent-green/10" icon={<Users size={20}/>} />
        <KpiCard title="Revenue Impact" value={`+${metrics.rev.toFixed(1)}%`} since="+5.2%" color="var(--green)" tailwindColor="text-accent-green" bg="bg-accent-green/10" icon={<Zap size={20}/>} />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Retention Area Chart */}
        <div className="lg:col-span-2 card p-5 relative group" id="chart-retention">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-heading font-semibold text-lg">Retention Over Time</h3>
            <button onClick={() => exportChart('chart-retention', 'retention_chart')} className="opacity-0 group-hover:opacity-100 transition-opacity btn-ghost text-xs py-1 px-3 flex items-center gap-1"><Download size={12}/> PNG</button>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={retentionData}>
              <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#7C3AED" stopOpacity={0.4}/>
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EAEF" />
              <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontWeight:600, fill:'#9CA3AF', fontSize:12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill:'#9CA3AF', fontSize:12 }} dx={-10} />
              <Tooltip contentStyle={{ borderRadius:'16px', border:'none', boxShadow:'0 10px 30px rgba(124,58,237,0.15)', fontWeight:600 }} />
              <Area type="monotone" dataKey="v" name="Retention %" stroke="#7C3AED" strokeWidth={4} fill="url(#retGrad)" animationDuration={1500} isAnimationActive={true} activeDot={{ r:7, strokeWidth:0, fill:'#A78BFA' }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User Status Donut */}
        <div className="card p-5 flex flex-col group" id="chart-donut">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-heading font-semibold text-lg">User Status Breakdown</h3>
            <button onClick={() => exportChart('chart-donut', 'status_donut')} className="opacity-0 group-hover:opacity-100 transition-opacity btn-ghost text-xs py-1 px-3 flex items-center gap-1"><Download size={12}/> PNG</button>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={userPie} cx="50%" cy="50%" innerRadius={60} outerRadius={95} dataKey="value" paddingAngle={4} minAngle={15} labelLine={false} label={renderPieLabel} isAnimationActive={true} animationDuration={1000}>
                {userPie.map((_,i) => <Cell key={i} fill={PIE_COLORS[i]} stroke="transparent" className="hover:opacity-80 transition-opacity outline-none" style={{cursor:'pointer'}} />)}
              </Pie>
              <Tooltip formatter={(value: number) => [`${value}%`]} contentStyle={{ borderRadius:'12px', border:'none', boxShadow:'0 8px 24px rgba(0,0,0,0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-auto pt-4 border-t border-border">
            {userPie.map((p,i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-semibold text-text-body">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: PIE_COLORS[i] }}/> {p.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Performing Customers */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
             <div className="flex items-center gap-2">
               <div className="bg-yellow-100 p-2 rounded-xl text-yellow-600"><Trophy size={20}/></div>
               <h3 className="font-heading font-semibold text-lg">Top Performing Customers</h3>
             </div>
             <button className="text-primary-dark text-sm font-semibold hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {topPerformers.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 hover:bg-surface-bg rounded-xl transition-colors border border-transparent hover:border-border cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center text-white font-bold">{c.name.charAt(0)}</div>
                  <div>
                    <h4 className="font-semibold text-text-dark text-sm">{c.name}</h4>
                    <p className="text-xs text-text-muted">{c.orders} Orders Lifetime</p>
                  </div>
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-accent-green text-sm">{c.ltv}</h4>
                  <p className="text-xs text-text-muted text-right">LTV</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="card p-5 bg-gradient-to-br from-surface to-[#Fcfaff] border-primary-light/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-light/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
          <div className="flex items-center gap-2 mb-5 relative">
            <BrainCircuit size={22} className="text-primary-dark"/>
            <h3 className="font-heading font-semibold text-lg">AI At-Risk Recommendations</h3>
          </div>
          <div className="space-y-3 relative">
            {[
              { name: 'Swati Verma', prob: 88, offer: '20% Off Next Order', roi: '+34%' },
              { name: 'Kavita Nair', prob: 81, offer: 'Free Delivery', roi: '+28%' },
            ].map((r,i) => (
              <div key={i} className="bg-white border border-border/60 rounded-xl p-4 shadow-sm hover:shadow-soft-hover transition-shadow group">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-text-dark text-sm">{r.name}</span>
                  <span className="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase">🔴 {r.prob}% risk</span>
                </div>
                <p className="text-xs text-text-muted mb-3">Recommend: <span className="font-semibold text-primary-dark">{r.offer}</span></p>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-accent-green font-bold">ROI {r.roi}</span>
                  <button className="bg-primary-dark hover:bg-primary-light text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors shadow-sm group-hover:shadow-md">Apply Offer</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

/* ── Refactored Subcomponents ── */

function KpiCard({ title, value, color, tailwindColor, bg, icon, progress, since }: any) {
  return (
    <div className="card p-5 group flex flex-col justify-between h-full relative overflow-hidden">
       {/* Background gradient decorative blob */}
       <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 transition-transform group-hover:scale-150 duration-500`} style={{ background: color }}></div>
       
       <div className="flex justify-between items-start mb-2 relative">
         <span className="text-xs font-semibold text-text-muted uppercase tracking-widest">{title}</span>
         <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${tailwindColor}`}>
           {icon}
         </div>
       </div>
       
       <div className="relative">
         <div className={`text-4xl font-heading font-extrabold tracking-tight mb-2 ${title==='Retention Rate'?'grad-text':tailwindColor}`}>
            {value}
         </div>
         {progress !== undefined && (
            <div className="w-full bg-border h-1.5 rounded-full overflow-hidden mb-3">
              <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${progress}%`, background: color === 'var(--purple-dark)' ? 'linear-gradient(90deg, #7C3AED, #A78BFA)' : color }}/>
            </div>
         )}
         <div className={`flex items-center gap-1 text-xs font-semibold ${since.startsWith('+') ? 'text-accent-green' : 'text-accent-red'}`}>
           {since.startsWith('+') ? <ArrowUpRight size={14}/> : <TrendingDown size={14}/>}
           {since} vs last month
         </div>
       </div>
    </div>
  );
}
