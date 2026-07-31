import { useState } from 'react';
import { DashboardProvider } from './state/DashboardProvider';
import { DashboardHeader } from './components/DashboardHeader';
import { SimulationControls } from './components/SimulationControls';
import { TrackerPanel } from './components/TrackerPanel';
import { MapWorkspace } from './components/MapWorkspace';
import { AlertPanel } from './components/AlertPanel';
import { KpiBar } from './components/KpiBar';
import { PublicTrackingPage } from './components/PublicTrackingPage';
import { LandingPage } from './components/LandingPage';
import { AccessPage } from './components/AccessPage';

export default function App() {
  if (window.location.pathname.startsWith('/public')) return <PublicTrackingPage />;
  if (window.location.pathname.startsWith('/login')) return <AccessPage mode="login" />;
  if (window.location.pathname.startsWith('/signup')) return <AccessPage mode="signup" />;
  if (!window.location.pathname.startsWith('/dashboard')) return <LandingPage />;
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  );
}

function DashboardShell() {
  const [alertsOpen, setAlertsOpen] = useState(false);
  return (
    <div className="app">
      <DashboardHeader onToggleAlerts={() => setAlertsOpen((o) => !o)} />
      <SimulationControls />
      <div className="app__body">
        <TrackerPanel />
        <MapWorkspace />
        <AlertPanel open={alertsOpen} onClose={() => setAlertsOpen(false)} />
      </div>
      <KpiBar />
    </div>
  );
}
