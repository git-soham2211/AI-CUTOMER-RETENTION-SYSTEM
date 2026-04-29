import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, BrainCircuit, Truck, BarChart2, Settings, GitCompareArrows } from 'lucide-react';

const links = [
  { to: '/',          icon: <LayoutDashboard size={20}/>, label: 'Dashboard' },
  { to: '/customers', icon: <Users size={20}/>,           label: 'Customers' },
  { to: '/prediction',icon: <BrainCircuit size={20}/>,    label: 'AI Predictions' },
  { to: '/operations',icon: <Truck size={20}/>,           label: 'Operations' },
  { to: '/analytics', icon: <BarChart2 size={20}/>,       label: 'Reports' },
  { to: '/compare',   icon: <GitCompareArrows size={20}/>,label: 'Price Compare' },
  { to: '/settings',  icon: <Settings size={20}/>,        label: 'Settings' },
];

export default function Sidebar() {
  return (
    <div className="hidden md:flex flex-col w-64 bg-surface border-r border-border p-5 z-40 shadow-sm">
      {/* Enlarged Logo Section */}
      <div className="flex items-center gap-3 mb-10 pl-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-dark to-primary-light flex items-center justify-center shadow-soft">
          <span className="text-white font-heading font-extrabold text-xl">Q</span>
        </div>
        <span className="font-heading font-bold text-xl text-text-dark tracking-tight">QuickRetain</span>
      </div>

      {/* Nav Links */}
      <nav className="flex flex-col gap-1.5">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to==='/'} className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-xl no-underline font-sans font-semibold text-sm transition-all duration-200
            ${isActive 
              ? 'text-primary-dark bg-primary-dark/10 shadow-sm' 
              : 'text-text-muted hover:text-primary-dark hover:bg-surface-bg'}`
          }>
            {l.icon} {l.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
