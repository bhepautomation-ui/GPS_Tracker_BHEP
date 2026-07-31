---
title: Phase 11 — Data Model
type: product-phase
phase: 11
phase_name: Data Model
status: PASS
next_phase: 12
updated: 2026-07-28
tags: [product-builder, phase-11, data-model]
---

# Phase 11 — Data Model

> [!success] Gate result: PASS. Model mengadopsi migration 0001–0003 dan menutup lifecycle,
> relationship, index, serta audit. Berikutnya Phase 12 API Specification.

## Entity dan relationship

| Domain | Entitas | Relasi / tujuan |
|---|---|---|
| Event | event, event_category, route, checkpoint | Event memiliki kategori; kategori memiliki versioned route; route memiliki checkpoint/COT |
| Identity | app_user, tracker, participant_auth | app_user = staff auth; tracker = peserta/unit; participant_auth mengikat BIB+PIN/activation |
| Device | tracking_device, operational_assignment | assignment historis menghubungkan device dan tracker tanpa membuat peserta baru |
| Telemetry | location_update, participant_metrics, checkpoint_progress | raw immutable history; metrics/current derived; progress menyimpan GPS/manual source |
| Operations | operational_alert, result_override | alert occurrence dan audit perubahan hasil/penalti |
| Communication | chat_thread, chat_message | thread event/tracker; lokasi/chat mengikuti retensi |
| Result | participant_metrics, result_override, event_category revision | lifecycle registered→started→finished/DNS/DNF/DQ, provisional→official |

```text
event → category → route → checkpoint
event → tracker ← operational_assignment → tracking_device
tracker → location_update / participant_metrics / checkpoint_progress / operational_alert
tracker → participant_auth; tracker ↔ chat_thread → chat_message
```

## Aturan data, index, lifecycle

- UUID untuk entitas; identity `location_update` memakai bigint append-only.
- Unique: event+BIB, IMEI, route+checkpoint sequence, active assignment dikontrol policy/service.
- Index utama: `(tracker_id, recorded_at desc)`, `received_at`, alert event/state/severity, chat thread/time.
- `location_update` dan chat dipurge sesudah event finished + retention; result, audit, assignment,
  alert, consent, dan official revision tidak ikut purge otomatis.
- PostGIS geography menyimpan route/position/checkpoint; query route proximity memakai index spatial
  yang harus ditambahkan bila load test menunjukkan kebutuhan.
- RLS aktif; service role hanya ingestion/Edge Function; public memakai projection, bukan raw table.

## Gap terencana

- Tambah `participant` eksplisit bila identitas orang harus bertahan lintas event; schema saat ini
  memakai `tracker` sebagai identity event. **ASSUMPTION:** cukup untuk MVP event pertama.
- Tambah audit-event generik, visibility projection, notification delivery, device checklist, dan
  route version entity saat Phase 12/implementation menetapkan kontrak lengkap.

## Validasi gate

```text
PHASE: 11 — Data Model
STATUS: PASS
COMPLETED: Entity, field-class, relationship, index, lifecycle, retention, audit, dan RLS boundary jelas.
WARNINGS: participant lintas-event dan projection public memerlukan table/view tambahan.
BLOCKERS: Tidak ada.
NEXT PHASE: 12 — API Specification
```
