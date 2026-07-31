import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { TrackerDataSource } from '../data/TrackerDataSource';
import { SimulationDataSource } from '../data/SimulationDataSource';
import { SupabaseDataSource } from '../data/SupabaseDataSource';
import { isSupabaseConfigured } from '../lib/supabase';
import { computeKpis, filterTrackers, sortAlerts } from '../domain/selectors';
import { demoRoute } from '../simulation/defaultScenario';
import { dashboardReducer, initialState } from './dashboardReducer';
import { DashboardContext, type DashboardActions, type DashboardValue } from './dashboardContext';

// Injection point (Task 5.6): ganti factory ini dengan SupabaseDataSource kelak.
type Props = { children: React.ReactNode; createSource?: () => TrackerDataSource };

export function DashboardProvider({ children, createSource }: Props) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  const sourceRef = useRef<TrackerDataSource | null>(null);
  if (!sourceRef.current) sourceRef.current = (createSource ?? (() => {
    const eventId = import.meta.env.VITE_RACE_CONTROL_EVENT_ID as string | undefined;
    return isSupabaseConfigured && eventId ? new SupabaseDataSource(eventId) : new SimulationDataSource();
  }))();

  // Subscribe → stream frame ke store. Unsubscribe saat unmount (StrictMode-safe).
  useEffect(() => {
    const source = sourceRef.current!;
    const unsub = source.subscribe(
      (frame) => dispatch({ type: 'FRAME', frame }),
      (message) => dispatch({ type: 'ERROR', message }),
    );
    return () => { unsub(); };
  }, []);

  const source = sourceRef.current!;
  const actions: DashboardActions = useMemo(() => ({
    play: () => source.start(),
    pause: () => source.pause(),
    setSpeed: (s) => source.setSpeed(s),
    reset: () => { source.reset(); dispatch({ type: 'RESET_VIEW' }); },
    triggerIncident: (type, bib) => source.triggerIncident(type, bib),
    transitionAlert: (alertId, nextState) => source.transitionAlert(alertId, nextState),
    assignAlertToSelf: (alertId) => source.assignAlertToSelf(alertId),
    verifyCheckpoint: (trackerId, checkpointId) => source.verifyCheckpoint(trackerId, checkpointId),
    select: (bib) => dispatch({ type: 'SELECT', bib }),
    setFilter: (f) => dispatch({ type: 'SET_FILTER', filter: f }),
  }), [source]);

  // Data turunan (bukan disimpan ganda) — dihitung dari frame + filter.
  const value: DashboardValue = useMemo(() => {
    const { frame } = state;
    return {
      isSimulation: source.mode === 'simulation',
      status: frame.status,
      speed: frame.speed,
      virtualTimeMs: frame.virtualTimeMs,
      trackers: filterTrackers(frame.trackers, state.filter),
      totalCount: frame.trackers.length,
      kpis: computeKpis(frame.trackers, frame.alerts),
      alerts: sortAlerts(frame.alerts),
      routes: frame.routes ?? (source.mode === 'simulation' ? [demoRoute] : []),
      error: state.error,
      selectedBib: state.selectedBib,
      filter: state.filter,
      actions,
    };
  }, [state, actions, source.mode]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}
