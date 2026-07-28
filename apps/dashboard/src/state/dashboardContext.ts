import { createContext, useContext } from 'react';
import type {
  Alert, DashboardKpi, SimulationSpeed, SimulationStatus, TrackerFilter, TrackerSnapshot, IncidentType,
} from '../domain/types';

export type DashboardActions = {
  play: () => void;
  pause: () => void;
  setSpeed: (s: SimulationSpeed) => void;
  reset: () => void;
  triggerIncident: (type: IncidentType, bib: string) => void;
  select: (bib: string | null) => void;
  setFilter: (f: Partial<TrackerFilter>) => void;
};

export type DashboardValue = {
  status: SimulationStatus;
  speed: SimulationSpeed;
  virtualTimeMs: number;
  trackers: TrackerSnapshot[];   // sudah difilter + sort
  totalCount: number;            // sebelum filter
  kpis: DashboardKpi;
  alerts: Alert[];               // sudah disort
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
