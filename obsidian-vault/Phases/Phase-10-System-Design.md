---
title: Phase 10 — System Design
type: product-phase
phase: 10
phase_name: System Design
status: PASS
next_phase: 11
requires_human_approval: false
updated: 2026-07-28
tags: [product-builder, phase-10, system-design, pass]
---

# Phase 10 — System Design

> [!success] Gate result: PASS. Semua requirement utama memiliki jalur solusi teknis; detail
> entitas dan kontrak dilanjutkan di [[Phase-11-Data-Model]] dan Phase 12.

## Arsitektur target

```text
GPS Tracker ─TCP/HTTP→ Ingestion Adapter ─service role→ Supabase Postgres/PostGIS
                                                          ├─ Realtime → Race Control / Mobile
React/Vite Dashboard ─anon demo, authenticated staff→ ───┤
Expo Mobile ─JWT peserta/staff + Edge Functions→ ─────────┤
Public Web ─public projection / privacy policy→ ──────────┤
                                                          ├─ Storage: GPX, exports
                                                          └─ pg_cron / Edge Functions: retention, DNS, notifications
```

## Komponen dan keputusan

| Area | Solusi | Status / batas |
|---|---|---|
| Frontend internal | React + Vite, Leaflet, `TrackerDataSource`; simulator dapat diganti `SupabaseDataSource` | Fondasi tersedia |
| Mobile | Expo React Native; shell peserta dan Field Staff berbasis role | Belum diimplementasi |
| Ingestion | Node TCP gateway + adapter per protokol, service-role hanya di server | JSON test adapter tersedia; vendor adapter belum dipilih |
| Database | Supabase Postgres + PostGIS, RLS, migrations, Realtime | 0001–0003 tersedia |
| Auth staff | Supabase Auth email/password + `app_user` role | Policy staf tersedia; UI login belum ada |
| Auth peserta | Edge Function memvalidasi BIB+PIN/activation dan menerbitkan JWT scoped `tracker_id` | **ASSUMPTION**; ADR wajib sebelum implementasi |
| Authorization | RLS staff granular per event/assignment; peserta hanya event/tracker sendiri; public lewat projection | Demo anon policy wajib diganti sebelum production |
| API | Supabase client untuk read/realtime; Edge Functions untuk activation, help, public projection, sensitive command | Detail kontrak Phase 12 |
| Storage | Supabase Storage private: GPX/export; signed URL untuk download terotorisasi | Bucket/policy belum dibuat |
| Jobs | pg_cron: purge/DNS; Edge Function/worker: alert routing, exports, notification retry | DNS/purge ada; sisanya belum |
| Notification | Push provider + WhatsApp redirect fallback; critical alert memiliki retry/audit | Provider belum dipilih |
| Cache | Browser query cache untuk UI; current position/materialized view bila skala menuntut | Tidak perlu cache server pada demo |
| Observability | structured log ingestion, Supabase logs, error tracking dashboard/mobile, metrics freshness/latency | Log dasar ada; monitoring belum |
| Deploy | Dashboard static hosting; ingestion container/VM dengan TCP ingress; Supabase managed | Target host dan CI belum dipilih |
| Backup/recovery | Supabase backup/PITR sesuai plan, migration di Git, export audit; restore rehearsal | Konfigurasi perlu diverifikasi sebelum launch |

## Alur keamanan dan data

- Service role hanya berada di ingestion/Edge Function, tidak di dashboard/mobile/public web.
- Public map membaca view/projection yang sudah menerapkan delay, privacy zone, pembulatan, dan
  allowlist field; tidak pernah langsung `location_update`.
- Current position hanya berubah dari payload valid/terbaru; backlog tetap historical.
- Alert, assignment, override, finalisasi, dan purge menulis audit actor/waktu/alasan.
- Secret di environment terpisah per dev/staging/production; `.env` tidak masuk Git.

## Scalability, reliability, dan failure mode

- Target awal 160 tracker; write ingestion dibatch/deduplicate bila vendor burst.
- Index `(tracker_id, recorded_at)`, retention raw data, dan pembatasan trail/replay mencegah query
  membesar tanpa batas.
- Realtime putus tidak mengubah current state; klien menunjukkan freshness/last sync dan reconnect.
- Ingestion tidak menghentikan seluruh stream akibat satu payload invalid; dead-letter diagnostic
  terbatas untuk investigasi.
- Race Control tetap dapat mengoperasikan alert dari current state saat replay/export/job tertunda.

## Risiko dan mitigasi

- Protokol tracker/vendor belum final → ADR adapter + spike perangkat sebelum field trial.
- JWT peserta belum diputuskan → jangan membuka RLS peserta/public production sebelum Edge Function.
- Start/finish proximity saat ini MVP → line crossing/checkpoint rule masuk validasi hasil.
- Public visibility dan push provider belum dipilih → feature flag event dan provider abstraction.

## Validasi gate

```text
PHASE: 10 — System Design
STATUS: PASS
COMPLETED: Frontend, backend, database, auth, authorization, API, storage, jobs, cache,
notifications, deployment, monitoring, backup, security, scalability, dan failure mode ditentukan.
WARNINGS: Auth JWT peserta, vendor tracker, push provider, dan target hosting memerlukan ADR/keputusan.
BLOCKERS: Tidak ada untuk Phase 11.
NEXT PHASE: 11 — Data Model
```
