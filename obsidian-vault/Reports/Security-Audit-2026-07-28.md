---
title: Security Audit — 2026-07-28
type: security-audit
status: PASS WITH WARNINGS
---

# Security Audit

## PASS

- `git ls-files` tidak menemukan `.env`, PEM, atau key file yang ter-track.
- Service role hanya digunakan di proses server/ingestion/test/Edge Function; mobile memakai
  publishable/legacy anon key dan sesi Auth.
- Tidak ditemukan `dangerouslySetInnerHTML`, command execution dengan input pengguna, atau path file
  yang disusun dari input pengguna pada source aplikasi.
- Fungsi database baru memakai SECURITY DEFINER dengan `search_path` tetap, revoke public/anon, grant
  authenticated yang spesifik, dan authorization server-side dari session/event scope.

## Warning — Medium

- `participant-login` dan `participant-activate` memakai `Access-Control-Allow-Origin: *`.
  Keduanya tetap memvalidasi PIN/token dan login dibatasi rate limit, tetapi origin perlu dibatasi
  ketika domain produksi diputuskan. Ini adalah gate release, bukan bukti bahwa CORS production aman.

## Dependency note

- Mobile audit menyisakan 10 Moderate transitif Expo/xcode. Perbaikan otomatis menawarkan downgrade
  breaking ke Expo SDK 46 dan tidak diterapkan.
