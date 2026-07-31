---
title: Phase 13 — UI Design System
type: product-phase
phase: 13
phase_name: UI Design System
status: PASS
next_phase: 14
requires_human_approval: false
updated: 2026-07-28
---

# Phase 13 — UI Design System

> [!success] Gate result: PASS. Sistem visual mendahulukan keterbacaan operasi live pada desktop
> dan menerjemahkan pola yang sama untuk aplikasi React Native terpisah.

## Prinsip dan token

- **Operational clarity:** status, waktu, dan tingkat insiden harus terbaca dalam satu pandang.
- **Map-first, not map-only:** peta mendapat ruang terbesar, tetapi list, alert, dan detail selalu
  dapat dipakai tanpa mengandalkan warna atau marker saja.
- **Shared language:** token semantik dibagi; implementasi web dan React Native tidak berbagi
  komponen runtime.

| Token | Nilai awal | Kegunaan |
|---|---|---|
| `surface/canvas` | `#F6F8FB` | latar aplikasi |
| `surface/default` / `raised` | `#FFFFFF` / `#F1F5F9` | panel dan card |
| `text/primary` / `muted` | `#0F172A` / `#475569` | informasi dan label |
| `brand/primary` | `#0F766E` | aksi utama, focus ring |
| `status/success` | `#15803D` | normal / selesai |
| `status/warning` | `#B45309` | perlu perhatian |
| `status/danger` | `#B91C1C` | emergency / destructive |
| `status/info` | `#1D4ED8` | info / active route |
| spacing | 4, 8, 12, 16, 24, 32, 48 px | ritme layout |
| radius | 6, 10, 14 px | control, card, modal |
| elevation | 0, 1, 2 | struktur tanpa bayangan berlebih |

## Typography, grid, dan responsive

- Font UI: Inter/system sans; angka operasional memakai tabular numerals.
- Scale: 12 label, 14 body, 16 emphasis, 20 section, 28 page title, 36 metric hero; line-height
  minimal 1.4 untuk body.
- Desktop `>=1280`: shell 12 kolom, gutter 24, map + side panel dapat tampil bersamaan.
- Laptop `1024–1279`: 8 kolom, side panel collapsible; toolbar dapat wrap menjadi dua baris.
- Tablet `768–1023`: 8 kolom, map tetap utama; panel menjadi drawer/bottom sheet.
- Mobile `<=767`: 4 kolom, aksi primer sticky, detail dan filter menjadi full-screen sheet.
- Target sentuh minimal 44x44 px; target desktop minimum 32x32 px dengan label/tooltip.

## Komponen inti dan state

| Komponen | Aturan | State wajib |
|---|---|---|
| App shell / navigation | desktop rail + event switcher; mobile bottom tab atau stack | active, collapsed, unavailable |
| Button | satu primary per area; danger selalu berlabel | default, hover, focus, pressed, disabled, loading |
| Input / select / filter | label tetap terlihat; error di bawah field | default, focus, filled, disabled, error, loading |
| Status badge | teks + ikon/bentuk, tidak hanya warna | neutral, info, success, warning, danger |
| Card / metric | hierarchy title → value → context/time | default, selected, loading skeleton, empty, error |
| Data table / list | kolom kritis sticky; density comfortable/compact desktop | loading, empty, sort, filtered-empty, error |
| Map marker / route | bentuk dibedakan per type; cluster berlabel jumlah | live, stale, off-route, emergency, selected, hidden |
| Alert item | severity, timestamp, owner, CTA paling dekat | new, acknowledged, assigned, resolved, dismissed |
| Drawer / sheet / modal | detail non-destructive memakai drawer/sheet; confirm action memakai modal | open, focus-trapped, loading, error |
| Toast / inline notice | toast untuk feedback singkat; inline untuk action required | info, success, warning, error |

## Pola layar operasi desktop

- **Race Control:** top bar event + simulator controls; map canvas; alert rail; tracker detail drawer.
- **Setup/Fleet/Results:** heading dan primary action di atas; filter persistent; table/list sebagai
  content utama; destructive action harus confirm dan diaudit.
- **Simulator:** Play/Pause, speed, Off-route, Emergency, Reset memiliki label teks, shortcut
  opsional, status aktual, dan Reset selalu confirmation.
- Waktu selalu tampil dengan timezone event; stale data menampilkan "terakhir diperbarui".

## Aksesibilitas dan lokalitas

- Target WCAG 2.2 AA: contrast teks normal minimal 4.5:1, fokus terlihat, keyboard complete,
  semantic heading/landmark, dan live region untuk alert penting.
- Jangan menyampaikan lokasi, emergency, atau status tracker hanya dengan merah/hijau; sertakan
  icon, label, dan teks pembantu.
- Bahasa utama Indonesia; format tanggal/waktu `id-ID`, zona waktu event, dan teks dapat
  mengakomodasi label BIB/nomor peserta yang panjang.

## Handoff web dan React Native

- Satu paket desain mendefinisikan token, content model, icon name, state, dan acceptance visual.
- Dashboard web memakai CSS variables/design-token JSON; mobile React Native memakai token yang
  diekspor ke theme TypeScript. Tidak ada ketergantungan DOM atau Leaflet pada mobile.
- Peta mobile memakai provider native yang dipilih saat implementation; marker, severity, dan
  privacy rule harus ekuivalen secara semantik dengan web.

## Validasi gate

```text
PHASE: 13 — UI Design System
STATUS: PASS
COMPLETED: Token, typography, grid responsive, komponen/state, aksesibilitas, dan handoff web/mobile ditentukan.
WARNINGS: Brand final, icon library, serta provider peta mobile belum dipilih; token awal bersifat semantik.
BLOCKERS: Tidak ada.
ASSUMPTIONS: Desktop dashboard adalah permukaan operasi utama; mobile React Native adalah aplikasi terpisah.
NEXT PHASE: 14 — Prototype and Usability Test
```
