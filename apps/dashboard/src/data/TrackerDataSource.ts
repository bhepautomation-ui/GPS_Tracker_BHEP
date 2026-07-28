import type { IncidentType, SimulationFrame, SimulationSpeed } from '../domain/types';

/**
 * Kontrak data source dashboard. UI hanya bicara lewat interface ini — bukan ke
 * simulation engine langsung. Implementasi: SimulationDataSource (lokal, demo) dan
 * kelak SupabaseDataSource (realtime nyata) tanpa mengubah komponen.
 */
export interface TrackerDataSource {
  start(): void;
  pause(): void;
  setSpeed(speed: SimulationSpeed): void;
  reset(): void;
  triggerIncident(type: IncidentType, bib: string): void;
  /** Berlangganan frame; segera dipanggil dengan frame terkini. Return unsubscribe. */
  subscribe(fn: (frame: SimulationFrame) => void): () => void;
  dispose(): void;
}
