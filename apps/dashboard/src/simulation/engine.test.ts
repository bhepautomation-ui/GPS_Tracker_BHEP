import { describe, it, expect, vi, afterEach } from 'vitest';
import { SimulationEngine } from './engine';
import { buildScenario } from './defaultScenario';

const frameJSON = (e: SimulationEngine) => JSON.stringify(e.getFrame().trackers);

afterEach(() => { vi.useRealTimers(); });

describe('SimulationEngine — determinisme', () => {
  it('dua engine seed sama → snapshot identik', () => {
    const a = new SimulationEngine();
    const b = new SimulationEngine();
    for (let i = 0; i < 5; i++) { a.advanceVirtual(1000); b.advanceVirtual(1000); }
    expect(frameJSON(a)).toEqual(frameJSON(b));
    expect(a.getFrame().trackers).toHaveLength(25);
  });
});

describe('SimulationEngine — kontrol', () => {
  it('pause menghentikan virtual time', () => {
    vi.useFakeTimers();
    const e = new SimulationEngine();
    e.play();
    vi.advanceTimersByTime(1000);
    const t1 = e.getFrame().virtualTimeMs;
    expect(t1).toBeGreaterThan(0);
    e.pause();
    vi.advanceTimersByTime(2000);
    expect(e.getFrame().virtualTimeMs).toBe(t1);
  });

  it('speed tidak mengubah bentuk rute (posisi = fungsi virtual time)', () => {
    const a = new SimulationEngine();
    const b = new SimulationEngine();
    b.setSpeed(10);
    a.advanceVirtual(3000);
    b.advanceVirtual(3000);
    expect(a.getFrame().trackers.map((t) => t.position))
      .toEqual(b.getFrame().trackers.map((t) => t.position));
  });

  it('reset mengembalikan frame awal identik', () => {
    const e = new SimulationEngine();
    const initial = frameJSON(e);
    e.advanceVirtual(5000);
    expect(frameJSON(e)).not.toEqual(initial);
    e.reset();
    expect(frameJSON(e)).toEqual(initial);
    expect(e.getFrame().virtualTimeMs).toBe(0);
  });
});

describe('SimulationEngine — resilience & incident', () => {
  it('satu tracker rusak tidak menghentikan yang lain', () => {
    const scenario = buildScenario();
    scenario.trackers[0].pacePerMs = NaN;
    const e = new SimulationEngine(scenario);
    e.advanceVirtual(10_000);
    const trs = e.getFrame().trackers;
    expect(trs).toHaveLength(25);
    expect(trs[0].freshness).toBe('offline');       // snapshot fallback
    expect(Number.isFinite(trs[1].progress)).toBe(true);
  });

  it('off-route incident → satu alert, tanpa duplikat', () => {
    const e = new SimulationEngine();
    e.triggerIncident('off_route', '101');
    e.advanceVirtual(1000);
    e.advanceVirtual(1000);
    const offRouteAlerts = e.getFrame().alerts.filter((a) => a.kind === 'off_route' && a.bib === '101');
    expect(offRouteAlerts).toHaveLength(1);
    expect(e.getFrame().trackers.find((t) => t.bib === '101')?.offRoute).toBe(true);
  });
});
