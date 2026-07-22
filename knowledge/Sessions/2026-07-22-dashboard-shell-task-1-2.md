---
title: Jalur B Kickoff — Dashboard Shell (Task 1–2)
type: session
date: 2026-07-22
tags: [session, dashboard, ui, demo, frontend]
---

# 2026-07-22 — Jalur B: Dashboard Shell (Task 1–2)

Setelah status-review, user memilih **Jalur B** (bikin dashboard berbentuk) mengikuti
[[2026-07-21-rencana-implementasi-demo-dashboard|plan 12-task]]. Backend Supabase yang
sudah jadi ([[2026-07-22-rls-policies-vertical-slice]]) akan dicolok belakangan via
`SupabaseDataSource` di balik abstraksi `TrackerDataSource`.

## Task 1 — Baseline tooling ✅ (Milestone M0)
- `apps/dashboard/package.json`: script `typecheck`, `lint`, `test`, `test:watch`, `check`.
- Tambah Vitest + jsdom + Testing Library + jest-dom, ESLint flat config (+ react-hooks,
  react-refresh), `.nvmrc` (Node 22), `vitest.config.ts`, `src/test/setup.ts`.
- Smoke test render `<App/>` (mock leaflet untuk jsdom).
- Verifikasi: `npm run check` (typecheck+lint+test) hijau + `build` lolos.

## Task 2 — Design token + shell ✅ (Milestone M1 "UI reviewable")
- **Token system** dark command-center (extends palette lama): `src/styles/tokens.css`
  (warna, telemetri fresh/delayed/stale/offline/critical, severity, spacing, radius,
  z-index, focus-visible, prefers-reduced-motion), `layout.css` (grid 4-baris +
  responsif laptop/tablet drawer), `components.css`.
- **6 area shell** sebagai komponen: `DashboardHeader`, `SimulationControls` (Play/Pause,
  speed 1×–10×, status tag — visual), `TrackerPanel` (search+filter+baris tracker),
  `MapWorkspace` (Leaflet + rute + marker statis), `AlertPanel` (kartu severity + workflow),
  `KpiBar` (5 KPI), `StatePanel` (loading/empty/error/paused). Ikon = inline SVG (no emoji).
- `App.tsx` jadi composition root (hanya view state; tanpa logika simulator).
- Data statis di `sampleData.ts` untuk preview (diganti engine di Task 3–7).
- Verifikasi: component test keenam area muncul; `check` + `build` + dev server (200) lolos.

## Catatan arsitektur
- Kontrol simulasi masih visual — dihubungkan ke engine di Task 8.
- `lib/supabase.ts` + realtime App.tsx lama (vertical slice) disimpan di git history
  (commit 420752c) untuk `SupabaseDataSource` nanti.

## Next step
- Task 3–5: domain types + geometri + selectors, seeded RNG + engine 25 tracker,
  `TrackerDataSource`/`SimulationDataSource` + `DashboardProvider` (useReducer).
- Lanjut Task 6–9: peta live, panel/filter/KPI aktif, kontrol, workflow alert.
