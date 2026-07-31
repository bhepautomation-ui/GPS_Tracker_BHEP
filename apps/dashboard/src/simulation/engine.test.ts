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
    expect(a.getFrame().trackers).toHaveLength(28);
  });

  it('menyusun frame untuk 160 tracker tanpa membatasi jumlah peserta', () => {
    const scenario = buildScenario();
    const base = scenario.trackers;
    scenario.trackers = Array.from({ length: 160 }, (_, index) => ({
      ...base[index % base.length],
      id: `load-${index + 1}`,
      bib: String(1000 + index),
      name: `Load Rider ${index + 1}`,
    }));
    const engine = new SimulationEngine(scenario);
    engine.advanceVirtual(10_000);
    const frame = engine.getFrame();
    expect(frame.trackers).toHaveLength(160);
    expect(frame.trackers.every((tracker) => Number.isFinite(tracker.position.lat) && Number.isFinite(tracker.position.lng))).toBe(true);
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
    expect(trs).toHaveLength(scenario.trackers.length);
    expect(trs[0].freshness).toBe('offline');       // snapshot fallback
    expect(Number.isFinite(trs[1].progress)).toBe(true);
  });

  it('off-route incident → satu alert, tanpa duplikat', () => {
    const e = new SimulationEngine();
    e.triggerIncident('off_route', '1');
    e.advanceVirtual(1000);
    e.advanceVirtual(1000);
    const offRouteAlerts = e.getFrame().alerts.filter((a) => a.kind === 'off_route' && a.bib === '1');
    expect(offRouteAlerts).toHaveLength(1);
    expect(e.getFrame().trackers.find((t) => t.bib === '1')?.offRoute).toBe(true);
  });

  it('lifecycle alert hanya mengikuti transisi yang diizinkan', () => {
    const e = new SimulationEngine();
    e.triggerIncident('emergency', '1');
    const alertId = e.getFrame().alerts[0].id;
    e.transitionAlert(alertId, 'acknowledged');
    expect(e.getFrame().alerts[0].state).toBe('acknowledged');
    e.transitionAlert(alertId, 'new');
    expect(e.getFrame().alerts[0].state).toBe('acknowledged');
    e.transitionAlert(alertId, 'in_progress');
    e.transitionAlert(alertId, 'resolved');
    expect(e.getFrame().alerts[0].state).toBe('resolved');
  });
});
