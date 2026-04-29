import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Sparkles, LogIn } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: 'var(--surface)' }}>
      {/* Left Form */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 10%' }}>
        <div style={{ maxWidth: '400px', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: 'white', fontWeight: 800, fontSize: '1rem' }}>Q</span>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontFamily: 'Inter' }}>QuickRetain AI</h2>
          </div>

          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome back</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Log in to your dashboard to view the latest retention intelligence.</p>

          <form onSubmit={(e) => { e.preventDefault(); navigate('/'); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '0.75rem', top: '0.6rem', color: 'var(--text-muted)' }} />
                <input className="input-minimal" type="email" placeholder="name@company.com" style={{ paddingLeft: '2.5rem' }} required />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '0.75rem', top: '0.6rem', color: 'var(--text-muted)' }} />
                <input className="input-minimal" type="password" placeholder="••••••••" style={{ paddingLeft: '2.5rem' }} required />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" /> Remember me
              </label>
              <a href="#" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>Forgot password?</a>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}>Sign In</button>
            <button type="button" className="btn-secondary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              <LogIn size={18} /> Login with Google
            </button>
          </form>
        </div>
      </div>

      {/* Right Graphic */}
      <div style={{ flex: 1, background: 'linear-gradient(135deg, var(--color-primary), #4F46E5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', opacity: 0.1, width: '150%', height: '150%', background: 'radial-gradient(circle, white 10%, transparent 40%)' }}></div>
        
        <div style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '3rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.2)', color: 'white', maxWidth: '500px' }}>
          <Sparkles size={48} style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '1rem' }}>Predict. Retain. Grow.</h2>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.6, opacity: 0.9 }}>
            Join top quick-commerce leaders utilizing our Reinforcement Learning engine to stop churn before it happens.
          </p>
        </div>
      </div>
    </div>
  );
}
