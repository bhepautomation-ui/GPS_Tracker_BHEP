import { useRef, useState } from 'react';
import { DashboardProvider } from './state/DashboardProvider';
import { DashboardHeader } from './components/DashboardHeader';
import { SimulationControls } from './components/SimulationControls';
import { TrackerPanel } from './components/TrackerPanel';
import { MapWorkspace } from './components/MapWorkspace';
import { AlertPanel } from './components/AlertPanel';
import { KpiBar } from './components/KpiBar';
import { PublicTrackingPage } from './components/PublicTrackingPage';
import { ParticipantFrame } from './components/ParticipantFrame';
import { OrganizerWorkspace } from './components/OrganizerWorkspace';
import { LandingPage } from './components/LandingPage';
import { AccessPage } from './components/AccessPage';
import { useRoutePath, useLinkInterceptor } from './router';
import { createDefaultSource } from './data/defaultSource';
import { SourceContext } from './state/sourceContext';
import type { TrackerDataSource } from './data/TrackerDataSource';

export default function App() {
  useLinkInterceptor();
  const path = useRoutePath();
  // One shared data source for the whole session — survives view switches so the
  // simulation keeps its virtual time and running state across surfaces.
  const sourceRef = useRef<TrackerDataSource>();
  if (!sourceRef.current) sourceRef.current = createDefaultSource();

  return (
    <SourceContext.Provider value={sourceRef.current}>
      <Route path={path} source={sourceRef.current} />
    </SourceContext.Provider>
  );
}

function Route({ path, source }: { path: string; source: TrackerDataSource }) {
  if (path.startsWith('/public')) return <PublicTrackingPage />;
  if (path.startsWith('/participant')) return <ParticipantFrame />;
  if (path.startsWith('/organizer')) return <OrganizerWorkspace />;
  if (path.startsWith('/login')) return <AccessPage mode="login" />;
  if (path.startsWith('/signup')) return <AccessPage mode="signup" />;
  if (!path.startsWith('/dashboard')) return <LandingPage />;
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
