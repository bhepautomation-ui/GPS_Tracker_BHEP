---
title: Phase 12 — API Specification
type: product-phase
phase: 12
phase_name: API Specification
status: PASS
next_phase: 13
requires_human_approval: false
updated: 2026-07-28
---

# Phase 12 — API Specification

> [!success] Gate result: PASS. CRUD staff memakai Supabase RLS; aksi sensitif memakai Edge
> Functions berikut dengan format error standar.

## Konvensi

- Base: `/functions/v1`; JSON; `Authorization: Bearer <JWT>` kecuali endpoint public.
- Error: `{ "code", "message", "request_id", "details?" }`; 400 validation, 401 auth,
  403 authorization, 404 not found, 409 conflict, 422 rule violation, 429 rate limit, 500 internal.
- Realtime staff: `tracker`, `location_update`, `participant_metrics`, `operational_alert` setelah RLS.

| Method / path | Tujuan | Auth / authorization | Request / response ringkas |
|---|---|---|---|
| POST `/participant/activate` | QR activation + consent | token sekali pakai | token/device/consent → participant session scoped |
| POST `/participant/login` | BIB+PIN login | rate limited | event/BIB/PIN → participant session |
| POST `/help` | emergency/structured help | participant JWT | type/location? → alert id/status |
| POST `/alerts/{id}/transition` | acknowledge/assign/resolve/dismiss | staff + event scope | state/note/assignee → alert/audit |
| POST `/assignments` | assign/reassign device | staff | tracker/device/reason → assignment/history |
| POST `/checkpoints/verify` | manual checkpoint | field scope | checkpoint/tracker/source/time → progress |
| POST `/results/{category}/publish` | provisional/official/reopen | staff; Official Super Admin | state/reason → revision/status |
| POST `/exports` | create result export | staff scope | event/category/format → export job/download |
| POST `/routes/import` | GPX validation/version | admin event | file ref/category → validation/version |
| POST `/participants/import` | CSV import report | admin event | file ref/mapping → accepted/rejected rows |
| GET `/public/events/{slug}/tracking` | public map projection | public + policy | filter/cursor → delayed/public fields only |
| GET `/public/events/{slug}/participants/{bib}` | public detail | public + policy | → allowed display/progress only |
| POST `/ingestion/webhook` | HTTP vendor alternative | vendor signature | normalized payload → accepted/rejected counts |

## Supabase resources

- Staff CRUD/realtime mengandalkan RLS pada event, route, tracker, device, metrics, alert, chat.
- Storage: private `gpx` dan `exports`; signed URL dihasilkan Edge Function setelah authorization.
- `location_update` dari TCP gateway memakai service-role server-side, bukan endpoint browser.
- Public endpoint membaca view/projection yang menerapkan delay/privacy; raw telemetry dilarang.

## Validasi gate

```text
PHASE: 12 — API Specification
STATUS: PASS
COMPLETED: Endpoint, auth, authorization, request/response, validation, error standard, rate limit ditentukan.
WARNINGS: JWT peserta dan vendor signature harus diputuskan pada ADR sebelum implementasi.
BLOCKERS: Tidak ada.
NEXT PHASE: 13 — UI Design System
```
