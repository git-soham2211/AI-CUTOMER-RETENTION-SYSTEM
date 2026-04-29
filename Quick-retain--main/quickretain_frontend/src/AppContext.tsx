import { createContext, useContext, useState, ReactNode } from 'react';

type FilterState = {
  dateRange: string;
  region: string;
  segment: string;
  searchQuery: string;
};

type AppContextType = {
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [filters, setFiltersState] = useState<FilterState>({
    dateRange: 'Last 30 Days',
    region: 'All Regions',
    segment: 'All Customers',
    searchQuery: '',
  });

  const setFilters = (newFilters: Partial<FilterState>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
  };

  return (
    <AppContext.Provider value={{ filters, setFilters }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
