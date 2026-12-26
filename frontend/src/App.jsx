import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Detection from './pages/Detection';
import History from './pages/History';
import Analytics from './pages/Analytics';
import About from './pages/About';
import { checkHealth } from './services/api';
import { useDetectionHistory } from './hooks/useDetectionHistory';

const ROUTE_TITLES = {
  '/': 'AI Tower Detection Dashboard',
  '/detect': 'Tower Detection',
  '/history': 'Detection History',
  '/analytics': 'Analytics',
  '/about': 'About Model',
};

function AppShell() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const { history, stats, addRecord, deleteRecord, clearHistory } = useDetectionHistory();

  const refreshHealth = useCallback(async () => {
    setHealthLoading(true);
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'AI Tower Detection';

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={pageTitle}
          health={health}
          healthLoading={healthLoading}
          onRefreshHealth={refreshHealth}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Routes>
            <Route
              path="/"
              element={<Dashboard health={health} stats={stats} history={history} />}
            />
            <Route
              path="/detect"
              element={<Detection health={health} onDetectionComplete={addRecord} />}
            />
            <Route
              path="/history"
              element={
                <History
                  history={history}
                  onDelete={deleteRecord}
                  onClear={clearHistory}
                />
              }
            />
            <Route
              path="/analytics"
              element={<Analytics history={history} stats={stats} />}
            />
            <Route path="/about" element={<About health={health} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
