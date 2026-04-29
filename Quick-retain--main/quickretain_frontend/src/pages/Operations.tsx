import { MapPin, Navigation, Package, TrendingUp } from 'lucide-react';

const stores = [
  { name:'Store Alpha (Central)',  top:'28%', left:'38%', color:'#7C3AED', size:20 },
  { name:'Store Beta (East Hub)',  top:'55%', left:'60%', color:'#22C55E', size:16 },
  { name:'Store Gamma (North)',    top:'18%', left:'62%', color:'#F59E0B', size:14 },
  { name:'Store Delta (South)',    top:'72%', left:'30%', color:'#F87171', size:14 },
];

export default function Operations() {
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:'2rem' }}>
        <div>
          <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>Operations & Logistics</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', margin:0 }}>Dark store locations, delivery zones, and route optimization.</p>
        </div>
      </div>

      {/* Mini KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1.5rem', marginBottom:'1.5rem' }}>
        {[
          { icon:<MapPin size={20} color="#7C3AED"/>, bg:'#EDE9FE', label:'Avg Delivery Time', value:'12.4 min' },
          { icon:<Navigation size={20} color="#22C55E"/>, bg:'#DCFCE7', label:'Zone Coverage', value:'98.2%' },
          { icon:<Package size={20} color="#F59E0B"/>, bg:'#FEF3C7', label:'Cost per Order', value:'₹85' },
        ].map((k,i) => (
          <div key={i} className="card" style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
            <div style={{ width:44, height:44, borderRadius:12, background:k.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{k.icon}</div>
            <div>
              <p style={{ margin:'0 0 0.25rem', fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:600, textTransform:'uppercase' }}>{k.label}</p>
              <h2 style={{ margin:0, fontSize:'1.5rem' }}>{k.value}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* Map */}
      <div className="card" style={{ padding:0, overflow:'hidden', height:480 }}>
        <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h3 style={{ fontSize:'1rem', margin:0 }}>Live Dark Store Network</h3>
          <div style={{ display:'flex', gap:'0.5rem' }}>
            <button className="btn-ghost" style={{ fontSize:'0.75rem', padding:'0.3rem 0.75rem' }}>Heatmap View</button>
            <button className="btn-primary" style={{ fontSize:'0.75rem', padding:'0.3rem 0.75rem' }}>Route Optimizer</button>
          </div>
        </div>

        <div style={{ position:'relative', height:'100%', background:'#F0F4FF',
          backgroundImage:'linear-gradient(#E2E8F4 1px,transparent 1px),linear-gradient(90deg,#E2E8F4 1px,transparent 1px)',
          backgroundSize:'48px 48px' }}>

          {/* SVG Route Lines */}
          <svg style={{ position:'absolute', top:0, left:0, width:'100%', height:'100%', pointerEvents:'none' }}>
            <defs>
              <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.6}/>
                <stop offset="100%" stopColor="#A78BFA" stopOpacity={0.2}/>
              </linearGradient>
            </defs>
            <path d="M 380 134 Q 460 190 600 260" stroke="url(#routeGrad)" strokeWidth="2.5" fill="none"/>
            <path d="M 380 134 Q 430 90 620 86" stroke="#22C55E" strokeWidth="2" strokeDasharray="6,4" fill="none" opacity={0.6}/>
            <path d="M 600 260 Q 500 310 300 345" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6,4" fill="none" opacity={0.5}/>
          </svg>

          {/* Store Nodes */}
          {stores.map((s,i) => (
            <div key={i} title={s.name} style={{ position:'absolute', top:s.top, left:s.left, transform:'translate(-50%,-50%)', cursor:'pointer' }}>
              <div style={{
                width:s.size*1.8, height:s.size*1.8, borderRadius:'50%',
                background:s.color, border:'3px solid white',
                boxShadow:`0 0 0 ${s.size}px ${s.color}22`,
                display:'flex', alignItems:'center', justifyContent:'center',
                transition:'transform 0.2s',
              }}>
                <MapPin size={s.size/1.5} color="white"/>
              </div>
              <div style={{ position:'absolute', top:'110%', left:'50%', transform:'translateX(-50%)', whiteSpace:'nowrap', background:'white', padding:'0.2rem 0.5rem', borderRadius:6, fontSize:'0.7rem', fontWeight:600, color:'var(--text-dark)', boxShadow:'0 2px 8px rgba(0,0,0,0.1)' }}>
                {s.name}
              </div>
            </div>
          ))}

          {/* Legend */}
          <div style={{ position:'absolute', bottom:'1.5rem', right:'1.5rem', background:'white', padding:'1rem', borderRadius:12, boxShadow:'0 4px 16px rgba(0,0,0,0.08)' }}>
            <h4 style={{ margin:'0 0 0.625rem', fontSize:'0.8rem' }}>Legend</h4>
            {[
              { color:'#7C3AED', label:'Central Store' },
              { color:'#22C55E', label:'Micro-fulfillment' },
              { color:'#F59E0B', label:'Regional Hub' },
            ].map((l,i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.75rem', marginBottom:'0.375rem' }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:l.color }}/>
                {l.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
