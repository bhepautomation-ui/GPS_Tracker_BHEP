import { useState } from 'react';
import { DashboardProvider } from './state/DashboardProvider';
import { DashboardHeader } from './components/DashboardHeader';
import { SimulationControls } from './components/SimulationControls';
import { TrackerPanel } from './components/TrackerPanel';
import { MapWorkspace } from './components/MapWorkspace';
import { AlertPanel } from './components/AlertPanel';
import { KpiBar } from './components/KpiBar';

export default function App() {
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
