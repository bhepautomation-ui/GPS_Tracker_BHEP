import type { AlertState, IncidentType, SimulationFrame, SimulationSpeed } from '../domain/types';

/**
 * Kontrak data source dashboard. UI hanya bicara lewat interface ini — bukan ke
 * simulation engine langsung. Implementasi: SimulationDataSource (lokal, demo) dan
 * kelak SupabaseDataSource (realtime nyata) tanpa mengubah komponen.
 */
export interface TrackerDataSource {
  readonly mode: 'simulation' | 'live';
  start(): void;
  pause(): void;
  setSpeed(speed: SimulationSpeed): void;
  reset(): void;
  triggerIncident(type: IncidentType, bib: string): void;
  transitionAlert(alertId: string, nextState: AlertState): Promise<void>;
  assignAlertToSelf(alertId: string): Promise<void>;
  verifyCheckpoint(trackerId: string, checkpointId: string): Promise<void>;
  /** Berlangganan frame; error source disampaikan tanpa membocorkan detail backend. */
  subscribe(fn: (frame: SimulationFrame) => void, onError?: (message: string | null) => void): () => void;
  dispose(): void;
}
