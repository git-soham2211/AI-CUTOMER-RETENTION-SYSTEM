import { useEffect, useState } from 'react';
import { fetchCustomers } from '../services/api';
import { Search, Filter, Download } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchCustomers().then(setCustomers); }, []);

  const displayed = filter === 'all' ? customers
    : filter === 'high'   ? customers.filter(c => c.churn_probability > 0.6)
    : filter === 'medium' ? customers.filter(c => c.churn_probability > 0.3 && c.churn_probability <= 0.6)
    : customers.filter(c => c.churn_probability <= 0.3);

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:'2rem' }}>
        <div>
          <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>Customer Insights</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', margin:0 }}>Churn probabilities, LTV, and AI risk segmentation.</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}><Download size={14}/> Export</button>
          <button className="btn-primary">Add Customer</button>
        </div>
      </div>

      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.5rem', alignItems:'center' }}>
        <div style={{ position:'relative' }}>
          <Search size={15} style={{ position:'absolute', left:'0.75rem', top:'0.55rem', color:'var(--text-muted)' }}/>
          <input style={{ padding:'0.5rem 1rem 0.5rem 2.25rem', border:'1px solid var(--border)', borderRadius:10, fontFamily:'Inter,sans-serif', fontSize:'0.875rem', outline:'none', width:240 }} placeholder="Search customers..."/>
        </div>
        {['all','high','medium','low'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:'0.4rem 1rem', borderRadius:999, fontSize:'0.8rem', fontWeight:600, cursor:'pointer', border:'1.5px solid',
              borderColor: filter===f ? 'var(--purple-dark)' : 'var(--border)',
              background: filter===f ? 'var(--purple-dark)' : 'white',
              color: filter===f ? 'white' : 'var(--text-muted)',
              transition:'all 0.15s' }}>
            {f==='all' ? 'All' : f==='high' ? '🔴 High Risk' : f==='medium' ? '🟡 Medium' : '🟢 Safe'}
          </button>
        ))}
        <Filter size={16} color="var(--text-muted)" style={{ marginLeft:'auto' }}/>
      </div>

      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Risk Badge</th>
              <th>Churn Prob.</th>
              <th>Last Activity</th>
              <th>LTV</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((c,i) => {
              const p = Math.round(c.churn_probability * 100);
              const isHigh = p > 60, isMed = p > 30;
              return (
                <tr key={i}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                      <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#7C3AED,#A78BFA)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:'0.85rem', flexShrink:0 }}>
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight:600 }}>{c.name}</div>
                        <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {isHigh ? <span className="badge badge-red">🔴 High</span>
                      : isMed ? <span className="badge badge-yellow">🟡 Medium</span>
                      : <span className="badge badge-green">🟢 Safe</span>}
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                      <div className="prog-rail" style={{ width:80 }}>
                        <div className={`prog-fill ${isHigh ? 'prog-fill-red' : !isMed ? 'prog-fill-green' : ''}`} style={{ width:`${p}%` }}/>
                      </div>
                      <span style={{ fontSize:'0.8rem', fontWeight:600 }}>{p}%</span>
                    </div>
                  </td>
                  <td style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>2 days ago</td>
                  <td style={{ fontWeight:600, color:'var(--text-dark)' }}>₹4,820</td>
                  <td>
                    <button className="btn-ghost" style={{ fontSize:'0.75rem', padding:'0.3rem 0.75rem' }}>View Profile</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
