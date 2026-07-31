---
title: Field Validation Protocol
type: operations-protocol
status: READY FOR EXECUTION
---

# Field Validation Protocol

## Prasyarat

- Event uji, minimal satu peserta dan satu Field Staff telah ditugaskan.
- Dua Android/iOS fisik, perangkat GPS vendor, koneksi Wi-Fi dan seluler, serta Race Control web.
- Operator memiliki jalur komunikasi darurat di luar aplikasi.

## Skenario dan evidence

| ID | Skenario | Expected evidence |
|---|---|---|
| F-01 | QR activation → BIB/PIN login | token sekali pakai, sesi peserta terbentuk |
| F-02 | Consent → background location selama 30 menit | consent record, lokasi peserta masuk, freshness berubah benar |
| F-03 | Cabut consent/logout | task berhenti, upload berikutnya ditolak database |
| F-04 | Emergency peserta | alert Critical terlihat di Race Control, actor/waktu tercatat |
| F-05 | Field Staff BIB + checkpoint | verifikasi hanya event sendiri, receipt muncul |
| F-06 | Off-route/emergency simulator | alert lifecycle dapat diambil/ditangani/selesai |
| F-07 | jaringan hilang/pulih | UI tidak mengklaim delivery; recovery dibuktikan setelah pulih |
| F-08 | rollback rehearsal | backup/rollback target dan smoke test dicatat |

## Acceptance

- Semua F-01 s.d. F-06 PASS pada perangkat fisik.
- F-07 memiliki evidence error/recovery yang tidak menyesatkan pengguna.
- F-08 hanya PASS bila rollback benar-benar dilakukan pada environment non-produksi.
- Vendor GPS baru dinyatakan compatible setelah payload/protokol nyata lolos ingestion dan idempotency.

## Record hasil

Simpan waktu, perangkat/OS, build version, actor, network, screenshot/video, dashboard alert ID, dan
hasil PASS/FAIL pada session note. Failure Critical/High memblokir Phase 18/Release.

## Related

- [[Release-Readiness-Checklist]]
- [[Event-Operations-Runbook]]
- [[Phase-17-Verification-2026-07-28]]
