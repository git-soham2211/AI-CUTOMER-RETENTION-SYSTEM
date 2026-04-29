import { BrainCircuit, Zap, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const shapData = [
  { feature: 'Order Frequency', impact: -0.45 },
  { feature: 'App Opens (7d)',  impact: -0.32 },
  { feature: 'Cart Abandoned',  impact: 0.28  },
  { feature: 'Support Tickets', impact: 0.18  },
  { feature: 'Avg Basket Value',impact: -0.12 },
];

export default function Prediction() {
  return (
    <div>
      <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>AI Churn Engine</h1>
      <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', marginBottom:'2rem' }}>Explainable AI (SHAP) · Reinforcement Learning Offers</p>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.5rem' }}>
            <BrainCircuit size={22} color="#7C3AED"/>
            <h3 style={{ fontSize:'1rem' }}>Feature Importance (SHAP)</h3>
          </div>
          <p style={{ fontSize:'0.8rem', color:'var(--text-body)', marginBottom:'1rem', lineHeight:1.6 }}>
            Why the model flagged this cohort as <strong>87% churn risk</strong>. Red = drives churn. Green = protective factor.
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={shapData} layout="vertical" margin={{ left:20, right:20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal vertical={false}/>
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize:11 }}/>
              <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fontSize:12 }} width={130}/>
              <Tooltip contentStyle={{ borderRadius:10 }}/>
              <Bar dataKey="impact" radius={[0,4,4,0]}>
                {shapData.map((e,i) => <Cell key={i} fill={e.impact>0 ? '#F87171' : '#22C55E'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.5rem' }}>
            <Zap size={22} color="#F59E0B"/>
            <h3 style={{ fontSize:'1rem' }}>RL Offer Recommendation</h3>
          </div>

          <div style={{ background:'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border:'1px solid #DDD6FE', padding:'1.25rem', borderRadius:14, marginBottom:'1.5rem' }}>
            <span className="badge badge-yellow" style={{ marginBottom:'0.75rem' }}>Top Action Identified</span>
            <h2 style={{ fontSize:'1.25rem', color:'#5B21B6', marginBottom:'0.5rem' }}>Grant 20% Discount Bundle</h2>
            <p style={{ margin:0, color:'#6D28D9', fontSize:'0.85rem', lineHeight:1.5 }}>
              RL engine predicts a <strong>+42% expected reward</strong> in LTV retention offset compared to 'No Action'.
            </p>
          </div>

          {[
            { label:'Simulation Confidence', value:'94.2%' },
            { label:'Estimated Cost / User', value:'₹450' },
            { label:'Expected LTV Recovery', value:'₹8,200' },
          ].map((r,i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'0.75rem 0', borderBottom:'1px solid var(--border)' }}>
              <span style={{ color:'var(--text-muted)', fontSize:'0.875rem' }}>{r.label}</span>
              <span style={{ fontWeight:700, fontSize:'0.875rem' }}>{r.value}</span>
            </div>
          ))}

          <div style={{ display:'flex', gap:'0.75rem', marginTop:'1.5rem' }}>
            <button className="btn-primary" style={{ flex:1 }}>Apply Offer via API</button>
            <button className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}><RefreshCw size={14}/> Simulate</button>
          </div>
        </div>
      </div>
    </div>
  );
}
