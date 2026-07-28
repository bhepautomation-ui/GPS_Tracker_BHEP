import type { IncidentType, SimulationFrame, SimulationSpeed } from '../domain/types';
import { SimulationEngine } from '../simulation/engine';
import { buildScenario, demoRoute, DEFAULT_SEED } from '../simulation/defaultScenario';
import type { TrackerDataSource } from './TrackerDataSource';

/** Data source demo — membungkus SimulationEngine lokal (tanpa backend). */
export class SimulationDataSource implements TrackerDataSource {
  readonly route = demoRoute;
  private engine: SimulationEngine;

  constructor(seed: number = DEFAULT_SEED) {
    this.engine = new SimulationEngine(buildScenario(seed));
  }

  start() { this.engine.play(); }
  pause() { this.engine.pause(); }
  setSpeed(s: SimulationSpeed) { this.engine.setSpeed(s); }
  reset() { this.engine.reset(); }
  triggerIncident(type: IncidentType, bib: string) { this.engine.triggerIncident(type, bib); }
  subscribe(fn: (f: SimulationFrame) => void) { return this.engine.subscribe(fn); }
  dispose() { this.engine.dispose(); }
}
