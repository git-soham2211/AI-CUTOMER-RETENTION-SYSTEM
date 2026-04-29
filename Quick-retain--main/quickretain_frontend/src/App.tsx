import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Operations from './pages/Operations';
import Prediction from './pages/Prediction';
import Compare from './pages/Compare';
import { AppProvider } from './AppContext';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-wrap">
      <Sidebar />
      <div className="main-col">
        <Topbar />
        <div className="page-body">{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/"           element={<Layout><Dashboard /></Layout>} />
          <Route path="/customers"  element={<Layout><Customers /></Layout>} />
          <Route path="/prediction" element={<Layout><Prediction /></Layout>} />
          <Route path="/operations" element={<Layout><Operations /></Layout>} />
          <Route path="/analytics"  element={<Layout><Analytics /></Layout>} />
          <Route path="/compare"    element={<Layout><Compare /></Layout>} />
          <Route path="/settings"   element={<Layout><Settings /></Layout>} />
          <Route path="*"           element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
