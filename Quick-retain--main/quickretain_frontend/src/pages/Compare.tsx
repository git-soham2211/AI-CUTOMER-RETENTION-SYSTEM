import { useState, useEffect } from 'react';
import { Search, RefreshCw, TrendingDown, ShoppingCart, Clock } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const API = 'http://localhost:8001';

const PRODUCTS = ['milk','bread','eggs','banana','tomato','rice','atta','onion','potato','apple','butter','paneer','curd','orange juice','chocolate'];

export default function Compare() {
  const [query, setQuery]     = useState('milk');
  const [result, setResult]   = useState<any>(null);
  const [trends, setTrends]   = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  async function doSearch(name: string) {
    setLoading(true); setError(''); setResult(null); setTrends(null);
    try {
      const [cmpRes, trendRes] = await Promise.all([
        fetch(`${API}/compare?product_name=${encodeURIComponent(name)}`),
        fetch(`${API}/trends?product_name=${encodeURIComponent(name)}`),
      ]);
      if (!cmpRes.ok) throw new Error('Product not found');
      setResult(await cmpRes.json());
      if (trendRes.ok) setTrends(await trendRes.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { doSearch('milk'); }, []);

  const trendData = trends ? (() => {
    const map: Record<string, any> = {};
    (trends.blinkit || []).forEach((r: any) => {
      const k = r.timestamp.slice(0, 16);
      map[k] = { ...map[k], time: k, blinkit: r.price };
    });
    (trends.bigbasket || []).forEach((r: any) => {
      const k = r.timestamp.slice(0, 16);
      map[k] = { ...map[k], time: k, bigbasket: r.price };
    });
    return Object.values(map).slice(-20);
  })() : [];

  return (
    <div>
      <h1 style={{ fontSize:'1.75rem', marginBottom:'0.25rem' }}>Blinkit vs BigBasket</h1>
      <p style={{ color:'var(--text-muted)', fontSize:'0.875rem', marginBottom:'2rem' }}>Real-time product price & availability comparison engine.</p>

      {/* Search Bar */}
      <div className="card" style={{ marginBottom:'1.5rem', padding:'1.25rem' }}>
        <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'center' }}>
          <div style={{ position:'relative', flex:1, minWidth:240 }}>
            <Search size={15} style={{ position:'absolute', left:'0.75rem', top:'0.6rem', color:'var(--text-muted)' }}/>
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key==='Enter' && doSearch(query)}
              placeholder="Search product e.g. milk, eggs, rice…"
              style={{ width:'100%', padding:'0.5rem 1rem 0.5rem 2.25rem', border:'1px solid var(--border)', borderRadius:10, fontFamily:'Inter', fontSize:'0.875rem', outline:'none' }}
            />
          </div>
          <button className="btn-primary" onClick={() => doSearch(query)} disabled={loading} style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
            {loading ? <RefreshCw size={15} style={{ animation:'spin 1s linear infinite' }}/> : <Search size={15}/>}
            {loading ? 'Searching…' : 'Compare'}
          </button>
          <button className="btn-ghost" onClick={() => fetch(`${API}/refresh?product_name=${query}`, { method:'POST' }).then(() => doSearch(query))} style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <RefreshCw size={14}/> Refresh Data
          </button>
        </div>

        {/* Quick pills */}
        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.875rem' }}>
          {PRODUCTS.map(p => (
            <button key={p} onClick={() => { setQuery(p); doSearch(p); }} style={{
              padding:'0.25rem 0.75rem', borderRadius:999, fontSize:'0.75rem', fontWeight:600, cursor:'pointer',
              border:'1px solid var(--border)', background: query===p ? 'var(--purple-dark)' : 'white',
              color: query===p ? 'white' : 'var(--text-muted)', transition:'all 0.15s'
            }}>{p}</button>
          ))}
        </div>
      </div>

      {error && <div style={{ background:'#FEE2E2', color:'#991B1B', padding:'1rem', borderRadius:12, marginBottom:'1.5rem', fontSize:'0.875rem' }}>⚠️ {error} — Is the comparison service running on port 8001?</div>}

      {result && (
        <>
          {/* Side-by-Side Cards */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'1.5rem' }}>
            {['blinkit','bigbasket'].map(platform => {
              const d = result[platform];
              const isWinner = result.analysis?.cheaper_on === platform;
              return (
                <div key={platform} className="card" style={{ border: isWinner ? '2px solid var(--green)' : '1px solid var(--border)', position:'relative' }}>
                  {isWinner && (
                    <div style={{ position:'absolute', top:'-12px', left:'1.5rem', background:'var(--green)', color:'white', fontSize:'0.7rem', fontWeight:700, padding:'0.2rem 0.75rem', borderRadius:999 }}>
                      ✓ CHEAPER
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                    <div style={{ width:44, height:44, borderRadius:12, background: platform==='blinkit' ? '#FEF08A' : '#BBF7D0', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem' }}>
                      {platform==='blinkit' ? '⚡' : '🛒'}
                    </div>
                    <h2 style={{ fontSize:'1.25rem', textTransform:'capitalize' }}>{platform}</h2>
                  </div>

                  {d?.available === false ? (
                    <p style={{ color:'var(--red)', fontWeight:600 }}>❌ Not Available</p>
                  ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                      <div>
                        <p style={{ margin:0, fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:600, textTransform:'uppercase' }}>Price</p>
                        <h2 style={{ margin:0, fontSize:'2rem', color: isWinner ? 'var(--green)' : 'var(--text-dark)' }}>₹{d?.price?.toFixed(2)}</h2>
                      </div>
                      {[
                        { icon:<Clock size={15}/>,         label:'Delivery', val: d?.delivery_time },
                        { icon:<ShoppingCart size={15}/>,  label:'Unit',     val: d?.unit },
                      ].map((row,i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--text-body)', fontSize:'0.875rem' }}>
                          {row.icon} <span style={{ color:'var(--text-muted)' }}>{row.label}:</span> <strong>{row.val}</strong>
                        </div>
                      ))}
                      <div style={{ display:'flex', alignItems:'center', gap:'0.25rem' }}>
                        {'★'.repeat(Math.round(d?.rating || 0))}{'☆'.repeat(5 - Math.round(d?.rating || 0))}
                        <span style={{ fontSize:'0.8rem', marginLeft:'0.4rem', color:'var(--text-muted)' }}>{d?.rating}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Analysis Banner */}
          {result.analysis?.price_difference > 0 && (
            <div className="card" style={{ background:'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border:'1px solid #DDD6FE', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'1.5rem' }}>
              <TrendingDown size={36} color="var(--purple-dark)"/>
              <div>
                <h3 style={{ margin:'0 0 0.25rem', color:'var(--purple-dark)' }}>
                  Save ₹{result.analysis.price_difference.toFixed(2)} ({result.analysis.saving_percent}%) on <span style={{ textTransform:'capitalize' }}>{result.analysis.cheaper_on}</span>
                </h3>
                <p style={{ margin:0, fontSize:'0.875rem', color:'#6D28D9' }}>
                  Blinkit: ₹{result.analysis.blinkit_price?.toFixed(2)} &nbsp;·&nbsp; BigBasket: ₹{result.analysis.bigbasket_price?.toFixed(2)}
                </p>
              </div>
            </div>
          )}

          {/* Price Trend Chart */}
          {trendData.length > 1 && (
            <div className="card">
              <h3 style={{ fontSize:'1rem', marginBottom:'1.5rem' }}>Price Trend — {result.product_name}</h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={trendData}>
                  <defs>
                    <linearGradient id="blGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FBBF24"/><stop offset="100%" stopColor="#F59E0B"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F8"/>
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize:10 }} tickFormatter={v => v.slice(11,16)}/>
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize:11 }} tickFormatter={v => `₹${v}`}/>
                  <Tooltip contentStyle={{ borderRadius:10, border:'1px solid #E8EAEF' }} formatter={(v: any) => [`₹${v}`, '']}/>
                  <Legend/>
                  <Line type="monotone" dataKey="blinkit"   name="Blinkit"   stroke="#FBBF24" strokeWidth={2.5} dot={false} activeDot={{ r:5 }}/>
                  <Line type="monotone" dataKey="bigbasket" name="BigBasket" stroke="#22C55E" strokeWidth={2.5} dot={false} activeDot={{ r:5 }}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
      <style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
    </div>
  );
}
