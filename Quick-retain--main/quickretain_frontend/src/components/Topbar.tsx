import { Bell, Search, Menu } from 'lucide-react';
import { useAppContext } from '../AppContext';

export default function Topbar() {
  const { filters, setFilters } = useAppContext();

  return (
    <div className="h-16 bg-surface border-b border-border flex items-center px-4 md:px-8 gap-4 sticky top-0 z-50 shadow-sm">
      
      {/* Mobile Menu Button (mock) */}
      <button className="md:hidden p-2 text-text-muted hover:text-primary-dark">
        <Menu size={24} />
      </button>

      {/* Global Search */}
      <div className="relative flex-1 max-w-sm hidden md:block">
        <Search size={16} className="absolute left-3 top-2.5 text-text-muted"/>
        <input 
          type="text" 
          placeholder="Search customers, regions..." 
          value={filters.searchQuery}
          onChange={(e) => setFilters({ searchQuery: e.target.value })}
          className="w-full pl-9 pr-4 py-2 bg-surface-bg border border-border rounded-xl text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20 transition-all font-sans text-text-dark"
        />
      </div>

      <div className="flex-1 md:flex-none"></div>

      {/* Quick Filters */}
      <div className="hidden lg:flex gap-3">
        <select 
          value={filters.dateRange} 
          onChange={e => setFilters({ dateRange: e.target.value })}
          className="bg-white border border-border text-text-dark text-sm rounded-lg px-3 py-1.5 outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
          <option>Last 30 Days</option>
          <option>Last 7 Days</option>
          <option>Last Quarter</option>
        </select>
        <select 
          value={filters.region} 
          onChange={e => setFilters({ region: e.target.value })}
          className="bg-white border border-border text-text-dark text-sm rounded-lg px-3 py-1.5 outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
          <option>All Regions</option>
          <option>North</option>
          <option>South</option>
          <option>West</option>
        </select>
        <select 
          value={filters.segment} 
          onChange={e => setFilters({ segment: e.target.value })}
          className="bg-white border border-border text-text-dark text-sm rounded-lg px-3 py-1.5 outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
          <option>All Customers</option>
          <option>High-Value</option>
          <option>At-Risk</option>
          <option>New</option>
        </select>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 border-l border-border pl-4">
        <button className="relative p-2 text-text-muted hover:text-primary-dark transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent-red rounded-full border-2 border-white"></span>
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-dark to-primary-light flex items-center justify-center text-white font-bold text-sm shadow-md cursor-pointer hover:shadow-lg hover:scale-105 transition-all">
          M
        </div>
      </div>
    </div>
  );
}
