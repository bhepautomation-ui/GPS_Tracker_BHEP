---
title: Observability Runbook
type: operations-runbook
status: READY FOR CONFIGURATION
source: Phase 10 System Design; Phase 15 OBS-01
---

# Observability Runbook

## Log ingestion

`apps/ingestion` mengeluarkan JSON metadata-only dengan event berikut. Jangan masukkan IMEI,
credential, koordinat, payload mentah, BIB, atau pesan database mentah ke agregator log.

| Event | Field aman | Kegunaan |
|---|---|---|
| `gateway_started` | adapter, port, mode | kesehatan proses dan konfigurasi runtime |
| `telemetry_accepted` | mode, delaySeconds, isBackfill, persistLatencyMs | volume, keterlambatan, dan latency persist |
| `telemetry_rejected` | reasonCode, mode | error rate/perangkat belum siap tanpa identitas perangkat |
| `telemetry_persist_failed` | databaseCode | kegagalan menulis yang perlu investigasi operator berwenang |
| `rejection_audit_failed` | reasonCode, databaseCode | kegagalan audit rejection |
| `socket_error` | — | stabilitas TCP |

## Dashboard metrik minimum

1. Accepted/rejected per lima menit menurut `reasonCode`.
2. P95 `persistLatencyMs` dan persentase `isBackfill`.
3. Rasio `telemetry_persist_failed` dan `socket_error`.
4. Jumlah tracker `delayed`, `stale`, `offline`, dan `critical` dari Race Control.
5. Error refresh dashboard/mobile dan aksi emergency yang gagal.

## Alert awal

> [!warning] Ambang berikut adalah **ASSUMPTION** untuk staging/rehearsal; SRE/on-call harus
> menyesuaikannya dengan volume serta SLA vendor sebelum produksi.

- Critical: `telemetry_persist_failed` berulang selama 5 menit, atau gateway tidak menulis
  `gateway_started`/health evidence setelah deploy.
- High: reject rate >5% selama 15 menit, P95 persist >2 detik selama 15 menit, atau backfill >20%.
- High: tracker `critical` bertambah tajam di luar kondisi event yang diketahui.
- Medium: `DEVICE_UNASSIGNED`/`DEVICE_CREDENTIAL_UNCONFIGURED` muncul pada rehearsal.

## Triage

1. Konfirmasi mode gateway (`connected`, bukan `dry_run`) dan deployment version.
2. Bandingkan accepted/rejected; gunakan `reasonCode`, bukan pencarian IMEI pada log umum.
3. Periksa status Supabase dan konektivitas TCP; jangan menyalin payload/credential ke ticket.
4. Untuk satu perangkat, operator berwenang menyelidiki lewat inventory/audit database yang
   RLS-scoped, lalu rotasi credential bila perlu.
5. Catat waktu, environment, dashboard alert ID, dampak, dan tindakan di session note.

## Gate rilis

Konfigurasi log sink, owner on-call, dashboard metrik, serta alert routing masih memerlukan target
hosting/monitoring produksi. Karena belum ada host/domain/provider yang dipilih, runbook ini adalah
kontrak operasional dan tidak berarti monitoring produksi sudah aktif.

## Related

- [[Phase-10-System-Design]]
- [[Phase-15-Development-Backlog]]
- [[Event-Operations-Runbook]]
- [[Release-Readiness-Checklist]]
