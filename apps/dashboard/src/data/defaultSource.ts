import type { TrackerDataSource } from './TrackerDataSource';
import { SimulationDataSource } from './SimulationDataSource';
import { SupabaseDataSource } from './SupabaseDataSource';
import { isSupabaseConfigured } from '../lib/supabase';

// Single injection point for the app's tracker data source. Created once at the
// app root so one SimulationEngine (or SupabaseDataSource) is shared across surfaces.
export function createDefaultSource(): TrackerDataSource {
  const eventId = import.meta.env.VITE_RACE_CONTROL_EVENT_ID as string | undefined;
  return isSupabaseConfigured && eventId ? new SupabaseDataSource(eventId) : new SimulationDataSource();
}
