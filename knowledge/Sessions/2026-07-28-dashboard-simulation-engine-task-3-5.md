---
title: Dashboard Simulation Engine (Task 3–5)
type: session
date: 2026-07-28
tags: [session, dashboard, simulation, engine, frontend]
---

# 2026-07-28 — Simulation Core: bikin dashboard hidup (Task 3–5)

Lanjutan [[2026-07-22-dashboard-shell-task-1-2]]. Milestone **M2** (Simulation Core).
Marker sekarang **benar-benar bergerak** — deterministik, tanpa backend.

## Task 3 — Domain + geometri + selectors ✅
- `src/domain/types.ts`: Coordinate, Route, Checkpoint, Tracker, TrackerSnapshot, Alert,
  SimulationStatus/Speed, DashboardKpi, TrackerFilter, SimulationFrame (union selaras @gps/shared).
- `src/domain/geometry.ts`: haversine, `interpolateAlongPolyline(progress 0..1)`,
  `distancePointToPolylineMeters` (off-route 100 m via proyeksi equirectangular lokal).
- `src/domain/selectors.ts`: filter/sort tracker (search BIB/nama, urut BIB), sortAlerts
  (unresolved→severity→terbaru), computeKpis. Semua murni, tanpa Leaflet.
- Test: `geometry.test.ts` (7), `selectors.test.ts` (8).

## Task 4 — Seeded RNG + scenario + engine ✅
- `seededRandom.ts`: mulberry32 (deterministik).
- `defaultScenario.ts`: 1 rute demo + 3 checkpoint + **25 tracker** di 2 kategori
  (UCC 200K/100K), param per-tracker dari seed (pace, start delay, baterai, gap telemetri).
- `engine.ts`: virtual clock (stopped/running/paused/finished), tick 250 ms, Play/Pause,
  speed 1×/2×/5×/10×, Reset, `triggerIncident` (off-route/emergency), deteksi off-route +
  alert satu-occurrence, isolasi tracker rusak (try/catch per snapshot).
- Test `engine.test.ts` (6): determinisme (seed sama → snapshot identik), pause hentikan
  virtual time, speed tak ubah bentuk rute, reset kembali identik, 1 tracker rusak tak
  menjatuhkan 24 lain, off-route → 1 alert tanpa duplikat.

## Task 5 — Data source + store + provider ✅
- `data/TrackerDataSource.ts` (interface) + `SimulationDataSource.ts` (bungkus engine).
- `state/dashboardReducer.ts` (frame/select/filter/error) + `dashboardContext.ts` (hook
  `useDashboard`) + `DashboardProvider.tsx` (useReducer, subscribe→dispatch, unsubscribe
  saat unmount, derived filteredTrackers/kpis/sortedAlerts via useMemo).
- **Injection point**: `createSource` prop → ganti `SupabaseDataSource` kelak tanpa ubah komponen.
- Komponen dirombak baca context: header (jam virtual), controls (Play/speed/reset +
  tombol insiden off-route/emergency), TrackerPanel (list+search+filter+select live),
  MapWorkspace (marker bergerak dari frame, `setLatLng`, klik pilih), KpiBar, AlertPanel.
- `sampleData.ts` dihapus (tak terpakai).

## Verifikasi
- `npm run check` (typecheck+lint+test) hijau: **22 test lolos**. `build` lolos. Dev server 200.
- Bukti engine: tracker 110 progress 0→1 start→finish, status registered→started→finished,
  baterai turun; t=780s semua 25 finished.

## Next step
- Task 6–9: poles peta (trail tracker terpilih, auto-fit), StatePanel wiring (loading/empty/
  error/paused), konfirmasi reset, workflow alert New→Ack→In Progress→Resolved (transisi).
- Task 10–12: resilience/responsive/a11y pass, acuan UI React Native, paket demo.
