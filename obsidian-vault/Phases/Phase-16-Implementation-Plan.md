---
title: Phase 16 — Implementation Plan
type: product-phase
phase: 16
phase_name: Implementation Plan
status: PASS
next_phase: 17
requires_human_approval: false
updated: 2026-07-28
---

# Phase 16 — Implementation Plan

> [!success] Gate result: PASS. Pembangunan dimulai dari fondasi data dan keamanan, kemudian operasi
> live, hasil/public, quality gate, dan release readiness.

## Milestone dan release sequence

| Milestone | Sprint | Scope / exit criteria |
|---|---|---|
| M0 Foundation | 1 | `PLAT-01`, `DATA-01`, `AUTH-01`; CI hijau, migration/RLS diuji |
| M1 Trusted telemetry | 2 | `AUTH-02`, `ING-01`; participant session, normalizer/idempotency, reject trail |
| M2 Operations beta | 3–4 | `OPS-01`, `OPS-02`, `RC-01`, `RC-02`; demo internal end-to-end dengan data simulasi |
| M3 Results & public beta | 5 | `RES-01`, `PUB-01`; results lifecycle dan projection privacy diuji |
| M4 Quality/release candidate | 6 | `OBS-01`, `QA-01`, `REL-01`; UAT, security/accessibility/performance, rollback rehearsal |
| M5 Mobile increment | setelah M4 | `MOB-01`, lalu `MOB-02`; aplikasi React Native terpisah |

## Dependency map

```text
PLAT-01 → DATA-01 → AUTH-01 → { AUTH-02, OPS-01 }
DATA-01 → ING-01 → { OPS-02, RC-01 }
OPS-01 + RC-01 → RC-02
AUTH-02 + ING-01 → OPS-02 → RES-01
DATA-01 + visibility ADR → PUB-01
{ RC-02, RES-01, PUB-01 } → QA-01 → REL-01
{ AUTH-02, PUB-01, UI tokens } → MOB-01 → MOB-02
```

## Execution rules

- Kerjakan per task: review requirement → implement → test → review → mark complete.
- M0–M4 menggunakan staging/internal simulation data; produksi tidak dimulai tanpa Phase 18–19 gate.
- Dashboard task 1–5 menjadi baseline yang diregresikan, bukan otomatis dianggap memenuhi task
  backlog lanjutan.
- Setiap perubahan PRD v2 sesudah ini memakai Change Request dan mengaitkan screen/data/API/task.

## Technical risk plan

| Risiko | Mitigasi / trigger | Owner |
|---|---|---|
| Vendor protocol atau signature tidak tersedia | adapter contract + mock; blok hanya ingestion vendor, bukan simulator | Backend |
| JWT peserta belum diputuskan | ADR sebelum AUTH-02; jangan membuka tabel participant anonim | Tech lead |
| Kebocoran public location | projection view, test negative RLS, privacy review sebelum PUB-01 | Security/Backend |
| Realtime volume/stale data | batch/index/load test; stale indicator dan backfill terpisah | Backend/Web |
| UI desktop/mobile drift | token source + visual acceptance checklist | Design/Web/Mobile |

## Validasi gate

```text
PHASE: 16 — Implementation Plan
STATUS: PASS
COMPLETED: Sprint, milestone, dependency map, release sequence, execution rule, dan risk plan tersedia.
WARNINGS: Vendor, JWT peserta, privacy delay, hosting, serta mobile map provider memerlukan ADR/konfigurasi sebelum task terkait.
BLOCKERS: Tidak ada untuk memulai Phase 17 pada scope yang dependency-nya telah siap.
NEXT PHASE: 17 — Development
```
