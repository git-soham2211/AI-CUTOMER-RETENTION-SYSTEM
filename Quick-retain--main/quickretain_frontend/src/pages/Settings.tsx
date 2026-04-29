import { Save } from 'lucide-react';

export default function Settings() {
  return (
    <div>
      <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>Platform Settings</h1>
      <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', marginBottom:'2rem' }}>Configure engine parameters and budget caps.</p>

      <div style={{ display:'grid', gridTemplateColumns:'minmax(300px,700px)', gap:'1.5rem' }}>
        <div className="card">
          <h3 style={{ fontSize:'1rem', marginBottom:'1.5rem', paddingBottom:'1rem', borderBottom:'1px solid var(--border)' }}>
            Offer Economics
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <div>
              <label style={{ display:'block', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Max Discount Budget per User (₹)</label>
              <input type="number" defaultValue={500} style={{ border:'1px solid var(--border)', borderRadius:10, padding:'0.5rem 0.875rem', fontFamily:'Inter', fontSize:'0.875rem', outline:'none', width:200 }}/>
              <p style={{ margin:'0.5rem 0 0', fontSize:'0.8rem', color:'var(--text-muted)' }}>RL engine will not exceed this per-user allocation.</p>
            </div>
            <div>
              <label style={{ display:'block', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Offer Frequency Cap (Days)</label>
              <input type="number" defaultValue={14} style={{ border:'1px solid var(--border)', borderRadius:10, padding:'0.5rem 0.875rem', fontFamily:'Inter', fontSize:'0.875rem', outline:'none', width:200 }}/>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize:'1rem', marginBottom:'1.5rem', paddingBottom:'1rem', borderBottom:'1px solid var(--border)' }}>
            Model Configuration
          </h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <div>
              <label style={{ display:'block', fontWeight:600, fontSize:'0.875rem', marginBottom:'0.5rem' }}>Churn Probability Threshold</label>
              <select className="select-sm" style={{ width:200 }}>
                <option value="0.5">Conservative (&gt;50%)</option>
                <option value="0.75">Standard (&gt;75%)</option>
                <option value="0.9">Aggressive (&gt;90%)</option>
              </select>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <input type="checkbox" id="abTest" defaultChecked style={{ width:18, height:18, accentColor:'var(--purple-dark)' }}/>
              <label htmlFor="abTest" style={{ fontWeight:500, fontSize:'0.875rem' }}>Enable A/B Testing holdouts (10%)</label>
            </div>
          </div>
        </div>

        <div>
          <button className="btn-primary" style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <Save size={16}/> Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
