import { createContext, useContext } from 'react';
import type {
  Alert, AlertState, DashboardKpi, Route, SimulationSpeed, SimulationStatus, TrackerFilter, TrackerSnapshot, IncidentType,
} from '../domain/types';

export type DashboardActions = {
  play: () => void;
  pause: () => void;
  setSpeed: (s: SimulationSpeed) => void;
  reset: () => void;
  triggerIncident: (type: IncidentType, bib: string) => void;
  transitionAlert: (alertId: string, nextState: AlertState) => Promise<void>;
  assignAlertToSelf: (alertId: string) => Promise<void>;
  verifyCheckpoint: (trackerId: string, checkpointId: string) => Promise<void>;
  select: (bib: string | null) => void;
  setFilter: (f: Partial<TrackerFilter>) => void;
};

export type DashboardValue = {
  isSimulation: boolean;
  status: SimulationStatus;
  speed: SimulationSpeed;
  virtualTimeMs: number;
  trackers: TrackerSnapshot[];   // sudah difilter + sort
  totalCount: number;            // sebelum filter
  kpis: DashboardKpi;
  alerts: Alert[];               // sudah disort
  routes: Route[];
  error: string | null;
  selectedBib: string | null;
  filter: TrackerFilter;
  actions: DashboardActions;
};

export const DashboardContext = createContext<DashboardValue | null>(null);

export function useDashboard(): DashboardValue {
  const v = useContext(DashboardContext);
  if (!v) throw new Error('useDashboard harus dipakai di dalam <DashboardProvider>');
  return v;
}
