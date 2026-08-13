import { useState } from 'react';
import { DashboardProvider } from '../state/DashboardProvider';
import { DashboardHeader } from './DashboardHeader';
import { SimulationControls } from './SimulationControls';
import { TrackerPanel } from './TrackerPanel';
import { MapWorkspace } from './MapWorkspace';
import { AlertPanel } from './AlertPanel';
import { KpiBar } from './KpiBar';
import type { TrackerDataSource } from '../data/TrackerDataSource';

/** Live operations view. Staff-only — rendered inside the Organizer workspace. */
export function RaceControl({ source }: { source: TrackerDataSource }) {
  return (
    <DashboardProvider createSource={() => source}>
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
