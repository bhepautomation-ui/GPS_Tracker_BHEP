import { useState } from 'react';
import { DashboardHeader } from './components/DashboardHeader';
import { SimulationControls, type SimStatus, type Speed } from './components/SimulationControls';
import { TrackerPanel } from './components/TrackerPanel';
import { MapWorkspace } from './components/MapWorkspace';
import { AlertPanel } from './components/AlertPanel';
import { KpiBar, type Kpis } from './components/KpiBar';

// Composition root — hanya view state shell. Logika simulasi masuk lewat
// DashboardProvider + TrackerDataSource (Task 4–5), bukan di sini.
const SAMPLE_KPIS: Kpis = { online: 23, total: 25, delayedOffline: 3, offRoute: 1, emergency: 1, finished: 4 };

export default function App() {
  const [status, setStatus] = useState<SimStatus>('paused');
  const [speed, setSpeed] = useState<Speed>(1);
  const [selectedBib, setSelectedBib] = useState<string | null>(null);
  const [alertsOpen, setAlertsOpen] = useState(false);

  return (
    <div className="app">
      <DashboardHeader
        eventName="Jakarta UCC · 25–30 Okt 2026 · Antasari Place"
        virtualClock="00:12:45"
        live={status === 'running'}
        onToggleAlerts={() => setAlertsOpen((o) => !o)}
      />
      <SimulationControls
        status={status}
        speed={speed}
        onPlayPause={() => setStatus((s) => (s === 'running' ? 'paused' : 'running'))}
        onSpeed={setSpeed}
        onReset={() => { setStatus('paused'); setSpeed(1); setSelectedBib(null); }}
      />
      <div className="app__body">
        <TrackerPanel selectedBib={selectedBib} onSelect={setSelectedBib} />
        <MapWorkspace />
        <AlertPanel open={alertsOpen} onClose={() => setAlertsOpen(false)} />
      </div>
      <KpiBar kpis={SAMPLE_KPIS} />
    </div>
  );
}
