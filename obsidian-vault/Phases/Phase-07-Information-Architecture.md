---
title: Phase 07 — Information Architecture
type: product-phase
phase: 7
phase_name: Information Architecture
status: PASS
next_phase: 8
requires_human_approval: false
updated: 2026-07-28
tags: [product-builder, phase-07, information-architecture, pass]
---

# Phase 07 — Information Architecture

> [!success] Gate result: PASS
> Semua kapabilitas MVP P0 dari PRD v2 memiliki lokasi, permukaan pengguna, dan batas akses yang
> jelas. Fase berikutnya adalah [[Phase-08-User-Flow]].

## Sumber dan batas

- Sumber utama: `../../2026-07-22-gps-tracking-event-prd-v2.md` ([[SRC-003]]).
- Konteks teknis: `../../knowledge/Architecture.md` dan [[Build Progress 2026-07-28]].
- Ini adalah arsitektur informasi, bukan desain visual, data model, API, atau perubahan kode.

## Prinsip IA

1. **Event sebagai konteks utama.** Semua area operasional internal berada di bawah event aktif;
   perpindahan event selalu terlihat di header.
2. **Pisahkan penyiapan, operasi live, dan hasil.** Konfigurasi event tidak bercampur dengan
   race-control live; perubahan sensitif saat Live harus masuk audit.
3. **Least-privilege visibility.** Internal, peserta event, dan publik memakai permukaan serta
   payload berbeda; data privat tidak sekadar disembunyikan secara visual.
4. **Map-first ketika waktu kritis.** Race control, peserta, panitia lapangan, dan publik memulai
   dari peta atau status yang relevan, lalu membuka detail secara progresif.
5. **Satu identitas peserta, banyak perangkat sepanjang waktu.** Detail peserta dan riwayat
   assignment tetap terpisah dari inventory device.

## Sitemap dan struktur navigasi

```text
Platform Internal (Super Admin / Admin Event / Race Control)
├── Sign in
├── Event switcher
├── Portfolio event (Super Admin)
│   ├── Event list
│   ├── Create / archive event
│   └── Global admin & retention
└── Event workspace
    ├── Race Control
    │   ├── Live map
    │   ├── Tracker list & detail
    │   ├── Alert queue & incident detail
    │   ├── Device health
    │   ├── Checkpoint / COT monitor
    │   └── Replay
    ├── Setup
    │   ├── Event profile & lifecycle
    │   ├── Categories
    │   ├── Routes / GPX versions
    │   ├── Checkpoints / COT / sensitive zones
    │   ├── Participants import & participant detail
    │   ├── Team access
    │   ├── Visibility / public map policy
    │   └── Alert rules
    ├── Device Fleet
    │   ├── Inventory & device detail
    │   ├── Preparation checklist
    │   ├── Assignment / reassignment history
    │   ├── Handover / return
    │   └── Spare / faulty / lost queue
    ├── Results
    │   ├── Provisional by category
    │   ├── Validation / override / penalty
    │   ├── Official publication / reopen revision
    │   └── Export CSV / XLSX / PDF
    └── Audit & Operations
        ├── Audit log
        ├── Ingestion health
        └── Event runbook / contacts

Field Staff Mobile
├── Sign in
├── My assignments
├── Area map / task detail
├── Checkpoint verification (scan QR / BIB lookup)
├── Incident assignment & contact race control
└── Device replacement report

Participant Mobile
├── Activation / BIB + PIN sign in
├── Event home & my status
├── My map / route / checkpoints / COT
├── Provisional leaderboard
├── Help center (emergency and structured help)
├── One-to-one chat / WhatsApp redirect
└── Consent, privacy, and account settings

Public Web
├── Event public page
├── Live map / map-list toggle
├── Search BIB / display name / category filter
├── Public participant detail
├── Event status / route / checkpoint summary
└── Privacy, delay, and last-update notice
```

## Navigasi per permukaan

| Permukaan | Navigasi primer | Navigasi kontekstual | Default entry |
|---|---|---|---|
| Internal desktop | Race Control, Setup, Device Fleet, Results, Audit | event switcher, kategori, tracker/incident drawer | Race Control bila event Live; Setup bila Draft |
| Field mobile | My assignments, Map, Checkpoint, Contact | task/incident detail sheet | My assignments |
| Participant mobile | Home, Map, Leaderboard, Help | checkpoint/COT and chat detail | Event home |
| Public web | Map, Search, Route | participant detail sheet, category filter | Event public page |

## Role dan akses

| Kapabilitas | Super Admin | Admin Event / Race Control | Field Staff | Medis / Sweeper / Marshal | Participant | Public |
|---|---:|---:|---:|---:|---:|---:|
| Portfolio event & global admin | Full | — | — | — | — | — |
| Event setup & team access | Full | Kelola event sendiri | — | — | — | — |
| Live map / precise internal telemetry | Full | Full event | Ditugaskan | Area/tugas ditugaskan | Diri sendiri + visibilitas event | Tidak |
| Alert workflow | Full | Create/assign/resolve | Update tugas sendiri | Receive/update tugas relevan | Kirim help request | Tidak |
| Checkpoint verification | Review | Kelola / review | Verify | Verify bila ditugaskan | Lihat status sendiri | Ringkasan publik |
| Device fleet / reassignment | Full | Kelola | Request/report & serah-terima | Lihat perangkat tugas | Tidak | Tidak |
| Results | Official/reopen | Provisional/validate | Tidak | Tidak | Lihat provisional | Status yang dipublikasi |
| Audit & privacy policy | Full | Event sendiri | Tidak | Tidak | Consent diri | Privacy notice |

**ASSUMPTION:** Medis, sweeper, dan marshal memakai shell Field Staff yang sama; hak aktualnya
dibatasi oleh assignment area, kategori, checkpoint, atau incident. Matriks izin rinci menjadi
artefak Phase 10/12.

## Struktur modul

| Modul | Tanggung jawab | Permukaan | Entitas utama |
|---|---|---|---|
| Identity & Access | Sign in, activation, consent, role/session | Semua non-public | User, participant auth, consent |
| Event Configuration | Event lifecycle, category, team, visibility | Internal Setup | Event, category, policy |
| Route Operations | GPX version, route, checkpoint, COT, sensitive zone | Internal Setup, map surfaces | Route, checkpoint, COT |
| Participant Registry | Import, BIB, profile, emergency contact | Internal Setup | Participant/tracker identity |
| Device Fleet | Inventory, readiness, assignment, replacement, return | Internal + Field | Device, assignment, checklist |
| Telemetry & Tracking | Ingestion health, current/historical position, freshness | Internal, participant, public | Location update, current position |
| Incident Management | Detection, alert, task assignment, resolution, audit | Internal + Field + participant request | Alert, incident, task |
| Results | Progress, result state, ranking, penalty, finalization | Internal + participant/public read | Metrics, result, revision |
| Communication | Help request, chat, contact escalation | Participant + Field + Internal | Thread, message, contact |
| Public Publishing | Public map, delayed position, privacy filtering | Public + Internal policy | Public projection, visibility policy |
| Reporting & Audit | Replay, export, audit log, operations runbook | Internal | Audit event, export, replay query |

## Hubungan antarmodul dan halaman

```text
Event Setup → Category / Route / Checkpoint / Visibility Policy
     ↓                         ↓
Participant Registry → Device Fleet Assignment → Telemetry & Tracking
                                                ↓
Race Control ← Incident Management ← Route / Freshness / Help signals
     ↓                  ↓                       ↓
Results ← Checkpoint / COT / Progress      Field Staff tasks
     ↓
Participant mobile & Public Publishing (melalui policy visibility)
```

Aturan hubungan:

- Klik tracker dari map, list, alert, checkpoint, atau hasil selalu membuka **Tracker Detail**
  yang sama dengan tab konteks, bukan halaman detail ganda.
- Klik device dari tracker membuka **Device Detail** dan riwayat assignment; reassignment kembali
  ke tracker/incident yang memulainya.
- Incident detail menautkan tracker, lokasi terakhir, assignment unit, percakapan, dan perubahan
  status tanpa membuka data pribadi di public surface.
- Hasil per kategori ditautkan ke detail peserta dan validasi checkpoint/COT, tetapi status
  Official hanya dapat diubah pada Results oleh Super Admin.

## Content hierarchy layar utama

### Race Control

1. Status event, koneksi, dan alert Critical terbuka.
2. Peta live, route context, dan tracker yang dipilih.
3. Queue alert dan daftar tracker/filter.
4. Detail tracker: freshness, lokasi, route progress, checkpoint/COT, device health.
5. Aksi terotorisasi: acknowledge/assign/resolve, reassignment, replay.

### Setup Event

1. Lifecycle readiness dan perubahan yang memblokir Go/No-Go.
2. Kategori, route version, checkpoint/COT.
3. Peserta, team access, dan device readiness.
4. Visibility/public policy dan alert rules.
5. Audit perubahan konfigurasi.

### Device Fleet

1. Readiness exceptions: low battery, no ping, conflict, faulty.
2. Assignment aktif dan spare tracker.
3. Detail device/checklist/handover-return history.
4. Remote command hanya bila protokol vendor mendukungnya.

### Participant dan Field Mobile

1. Status/tugas yang paling mendesak.
2. Peta dan konteks rute atau area tugas.
3. Checkpoint/COT atau detail incident.
4. Aksi cepat: emergency/help, verify, contact, report replacement.
5. Riwayat/chat/settings di level sekunder.

### Public Map

1. Status event, privacy/delay notice, dan pencarian.
2. Map/list serta filter kategori.
3. Detail peserta yang telah difilter policy publik.
4. Route/checkpoint summary dan lightweight mode.

## Traceability P0 → lokasi

| Area P0 PRD v2 | Lokasi IA utama |
|---|---|
| Event setup | Internal › Setup › profile/categories/routes/checkpoints/participants/team/visibility |
| Device fleet management | Internal › Device Fleet; Field › device replacement report |
| Location ingestion | Internal › Audit & Operations › ingestion health; Race Control › current telemetry |
| Race-control dashboard | Internal › Race Control › map/tracker/alert/device/COT/replay |
| Alert dan incident | Race Control › alert queue/incident detail; Field › assignments; Participant › Help |
| Participant mobile | Participant › activation/home/map/leaderboard/help/chat/privacy |
| Field staff mode | Field › assignments/map/checkpoint/contact/replacement |
| Public tracking map | Public › event page/map/search/detail/privacy; Internal › visibility policy |
| Results | Internal › Results; Participant/Public › published read-only status |
| Lifecycle, retention, audit | Setup › lifecycle; Audit & Operations › audit/runbook; Super Admin › retention |

## Fakta, asumsi, risiko, dan pertanyaan

**FACT:** PRD v2 menempatkan public map dan participant mobile dalam MVP P0.

**ASSUMPTION:** Event dapat tetap Draft/private sampai policy public map ditetapkan; saat public
tracking aktif, defaultnya memakai policy delay/privacy yang eksplisit, bukan posisi presisi mentah.

**RECOMMENDATION:** Gunakan satu tracker detail canonical dan satu event workspace contextual untuk
mengurangi duplikasi navigasi dan risiko inkonsistensi status.

**RISK:** Definisi gun time vs individual start, public visibility, dan peran incident commander
masih terbuka. User flow Phase 8 harus menandai keputusan tersebut sebagai decision point.

## Validasi gate

```text
PHASE: 7 — Information Architecture
STATUS: PASS
COMPLETED: Sitemap, struktur navigasi, page hierarchy, role/access, module map,
hubungan antarhalaman, content hierarchy, dan traceability seluruh area P0.
WARNINGS: Public policy, start-time rule, serta incident commander belum diputuskan.
BLOCKERS: Tidak ada.
ASSUMPTIONS: Field roles memakai shell yang sama dengan scope assignment; public tracking
diaktifkan hanya melalui policy event.
OPEN QUESTIONS: Gun time vs individual start; real-time vs delayed public map; owner produk dan
incident commander; batas chat P0.
NEXT PHASE: 8 — User Flow
```

## Sinkronisasi Graphify

- Perintah: `graphify update .`
- Hasil: PASS WITH WARNINGS pada 2026-07-28; 3.054 node, 3.165 edge, 544 komunitas.
- Verifikasi: node Phase 7, Phase 8, state Product Builder, dan artefak IA tersedia dalam output
  kanonik `graphify-out/`.
- Warning non-blocking: package CLI Graphify 0.8.18 lebih lama daripada skill 0.9.23.

## Terkait

- [[Phase-06-PRD]]
- [[Phase-08-User-Flow]]
- [[Build Progress 2026-07-28]]
- [[02 Source Register]]
- [[Decision Log]]
