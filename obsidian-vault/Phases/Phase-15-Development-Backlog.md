---
title: Phase 15 — Development Backlog
type: product-phase
phase: 15
phase_name: Development Backlog
status: PASS
next_phase: 16
requires_human_approval: false
updated: 2026-07-28
---

# Phase 15 — Development Backlog

> [!success] Gate result: PASS. Seluruh scope MVP diturunkan menjadi epic, story, engineering task,
> acceptance criteria, dependensi, dan definition of done.

## Definition of done bersama

Kode reviewable, type/lint/test relevan lulus, RLS/authorization diuji untuk data sensitif, empty/
loading/error state tersedia, responsive dan keyboard path diuji, analytics/audit event bila diperlukan,
serta dokumentasi phase/operasi diperbarui.

| ID | Epic → task | Prioritas / owner | Dependensi | Est. | Acceptance / test case |
|---|---|---|---|---:|---|
| PLAT-01 | Environment, secrets, CI checks | P0 / Platform | — | 2d | env tervalidasi; build/test pada PR |
| DATA-01 | Lengkapi migration, indexes, retention/audit | P0 / Backend | PLAT-01 | 3d | schema Phase 11; migration up/down diverifikasi |
| AUTH-01 | Staff auth, app_user role/scope, RLS tests | P0 / Backend | DATA-01 | 3d | role di luar event mendapat 403/no rows |
| AUTH-02 | Participant activation/login JWT scoped | P0 / Backend | AUTH-01, ADR JWT | 3d | BIB+PIN/QR valid; rate limit dan expiry diuji |
| ING-01 | TCP/webhook normalizer + idempotency/DLQ | P0 / Backend | DATA-01, vendor contract | 5d | duplicate tidak menggandakan update; invalid masuk reasoned reject |
| OPS-01 | Assignment, readiness, route/participant import | P0 / Full stack | AUTH-01, DATA-01 | 5d | assignment history/audit dan import report tersedia |
| OPS-02 | Alert lifecycle, help, checkpoint verification | P0 / Full stack | AUTH-02, ING-01 | 5d | transition valid dan terotorisasi; audit tercatat |
| RC-01 | Race Control map/list/detail/realtime | P0 / Web | ING-01, OPS-01 | 5d | tracker selected konsisten map-list-drawer; stale terlihat |
| RC-02 | Simulator controls + confirmation/audit | P0 / Web | RC-01 | 3d | play/pause/speed/off-route/emergency/reset memenuhi UT-01–05 |
| RES-01 | Metrics, provisional/official results, export | P0 / Full stack | OPS-02 | 5d | only Super Admin publish official; export authorized |
| PUB-01 | Public projection, privacy/delay, public map | P0 / Full stack | DATA-01, visibility ADR | 4d | raw location tak muncul; policy off menghasilkan empty/denied state |
| MOB-01 | React Native shell, auth, event status/help | P1 / Mobile | AUTH-02, API | 5d | token/state/design semantics setara web |
| MOB-02 | Mobile map/checkpoint workflow | P1 / Mobile | PUB-01, provider decision | 5d | offline/error state dan touch target diverifikasi |
| OBS-01 | Analytics, operational logs, monitoring dashboard | P1 / Platform | RC-01, OPS-02 | 3d | event schema/alerting terdokumentasi |
| QA-01 | Automated, responsive, a11y, security, performance | P0 / QA | semua P0 | 5d | tidak ada critical/blocker; report evidence tersedia |
| REL-01 | Release checklist, backup/rollback, UAT | P0 / Platform | QA-01 | 3d | staging smoke test dan rollback rehearsal lulus |

## Epic traceability

- Race Control dan simulator: `RC-01`, `RC-02`; melanjutkan dashboard Task 1–5 yang sudah ada
  tanpa mengklaim task lanjutan selesai.
- Operasi event: `OPS-01`, `OPS-02`, `RES-01`; mengikuti API Phase 12 dan data model Phase 11.
- Peserta/public: `AUTH-02`, `PUB-01`; privacy merupakan acceptance wajib, bukan enhancement.
- React Native terpisah: `MOB-01`, `MOB-02`; dimulai setelah kontrak API dan token stabil.

## Prioritas release

1. P0 fondasi/data/auth/ingestion, lalu Race Control dan operasi event.
2. P0 results/public/privacy, quality, serta release readiness.
3. P1 mobile dan observability setelah MVP web operational stabil.

## Validasi gate

```text
PHASE: 15 — Development Backlog
STATUS: PASS
COMPLETED: Semua scope MVP memiliki epic/task, owner role, prioritas, dependency, estimate, DoD, dan test case ringkas.
WARNINGS: Estimate adalah asumsi kapasitas satu squad; keputusan vendor/JWT/privacy dapat mengubah urutan.
BLOCKERS: Tidak ada.
NEXT PHASE: 16 — Implementation Plan
```
