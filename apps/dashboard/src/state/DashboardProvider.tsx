import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { TrackerDataSource } from '../data/TrackerDataSource';
import { SimulationDataSource } from '../data/SimulationDataSource';
import { computeKpis, filterTrackers, sortAlerts } from '../domain/selectors';
import { dashboardReducer, initialState } from './dashboardReducer';
import { DashboardContext, type DashboardActions, type DashboardValue } from './dashboardContext';

// Injection point (Task 5.6): ganti factory ini dengan SupabaseDataSource kelak.
type Props = { children: React.ReactNode; createSource?: () => TrackerDataSource };

export function DashboardProvider({ children, createSource }: Props) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  const sourceRef = useRef<TrackerDataSource | null>(null);
  if (!sourceRef.current) sourceRef.current = (createSource ?? (() => new SimulationDataSource()))();

  // Subscribe → stream frame ke store. Unsubscribe saat unmount (StrictMode-safe).
  useEffect(() => {
    const source = sourceRef.current!;
    const unsub = source.subscribe((frame) => dispatch({ type: 'FRAME', frame }));
    return () => { unsub(); };
  }, []);

  const source = sourceRef.current!;
  const actions: DashboardActions = useMemo(() => ({
    play: () => source.start(),
    pause: () => source.pause(),
    setSpeed: (s) => source.setSpeed(s),
    reset: () => { source.reset(); dispatch({ type: 'RESET_VIEW' }); },
    triggerIncident: (type, bib) => source.triggerIncident(type, bib),
    select: (bib) => dispatch({ type: 'SELECT', bib }),
    setFilter: (f) => dispatch({ type: 'SET_FILTER', filter: f }),
  }), [source]);

  // Data turunan (bukan disimpan ganda) — dihitung dari frame + filter.
  const value: DashboardValue = useMemo(() => {
    const { frame } = state;
    return {
      status: frame.status,
      speed: frame.speed,
      virtualTimeMs: frame.virtualTimeMs,
      trackers: filterTrackers(frame.trackers, state.filter),
      totalCount: frame.trackers.length,
      kpis: computeKpis(frame.trackers, frame.alerts),
      alerts: sortAlerts(frame.alerts),
      selectedBib: state.selectedBib,
      filter: state.filter,
      actions,
    };
  }, [state, actions]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}
