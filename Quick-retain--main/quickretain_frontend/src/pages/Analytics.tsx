import { BarChart2, Download, Share2 } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const monthly = [
  { m:'Jan', offers:40, retained:24 }, { m:'Feb', offers:30, retained:14 },
  { m:'Mar', offers:20, retained:98 }, { m:'Apr', offers:27, retained:39 },
  { m:'May', offers:18, retained:48 }, { m:'Jun', offers:23, retained:38 },
  { m:'Jul', offers:34, retained:55 }, { m:'Aug', offers:42, retained:62 },
];

export default function Analytics() {
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:'2rem' }}>
        <div>
          <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>Analytics & Reports</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', margin:0 }}>Historical AI performance, offer yields, and trends.</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}><Download size={14}/> Export PDF</button>
          <button className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}><Share2 size={14}/> Share</button>
          <button className="btn-primary">Schedule Report</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <h3 style={{ fontSize:'1rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <BarChart2 size={18} color="#7C3AED"/> Retention vs Offer Redemptions
        </h3>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={monthly} margin={{ top:10, right:30 }}>
            <defs>
              <linearGradient id="offGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.3}/>
                <stop offset="100%" stopColor="#7C3AED" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="retGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C55E" stopOpacity={0.3}/>
                <stop offset="100%" stopColor="#22C55E" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F8"/>
            <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontWeight:600, fontSize:12 }}/>
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize:11, fill:'#9CA3AF' }}/>
            <Tooltip contentStyle={{ borderRadius:12, border:'1px solid #E8EAEF' }}/>
            <Legend/>
            <Area type="monotone" dataKey="offers"   name="Offers Sent"  stroke="#7C3AED" strokeWidth={2.5} fill="url(#offGrad)"/>
            <Area type="monotone" dataKey="retained" name="Retained"      stroke="#22C55E" strokeWidth={2.5} fill="url(#retGrad2)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h3 style={{ fontSize:'1rem', marginBottom:'1rem' }}>Report History</h3>
        <table className="data-table">
          <thead>
            <tr><th>Report</th><th>Generated</th><th>Size</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {[
              { name:'Q1 Churn Strategy Report', date:'Apr 02 2026', size:'1.2 MB' },
              { name:'Weekly Operations Cost', date:'Apr 05 2026', size:'450 KB' },
              { name:'Offer ROI Analysis', date:'Mar 28 2026', size:'890 KB' },
            ].map((r,i) => (
              <tr key={i}>
                <td style={{ fontWeight:600 }}>{r.name}</td>
                <td style={{ color:'var(--text-muted)' }}>{r.date}</td>
                <td style={{ color:'var(--text-muted)' }}>{r.size}</td>
                <td>
                  <div style={{ display:'flex', gap:'0.5rem' }}>
                    <button className="btn-ghost" style={{ fontSize:'0.75rem', padding:'0.25rem 0.6rem' }}>CSV</button>
                    <button className="btn-ghost" style={{ fontSize:'0.75rem', padding:'0.25rem 0.6rem' }}>PDF</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
