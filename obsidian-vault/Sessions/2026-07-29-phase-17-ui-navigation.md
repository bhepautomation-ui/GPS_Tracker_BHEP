---
title: Phase 17 UI Navigation — 2026-07-29
type: session
phase: 17
status: IN PROGRESS
---

# UI Navigation Update

- UI/UX Pro Max digunakan untuk information hierarchy dan light operational visual direction.
- Landing menu sekarang mengarahkan ke Overview, Capabilities, Operations, Public Tracking, dan
  Race Control; footer memberi recovery links yang sama.
- Public Tracking dan Race Control adalah dua entry surface berbeda. Modul internal yang memerlukan
  role tidak tampil sebagai menu landing.
- Mobile mempertahankan akses menu melalui horizontal navigation strip, bukan menyembunyikan link.
- Dashboard `npm run check` PASS (28 tests) dan production build PASS.

## Landing visual reference refinement

- Mengadaptasi _layout pattern_ referensi pengguna, bukan merek, data, atau asetnya: navigation putih,
  hero biru full-width, copy dan CTA kiri, serta kartu live-map sintetis di kanan.
- Hero sekarang menggunakan English copy `Effortless live tracking for endurance events.` dengan
  `Explore the demo` sebagai CTA internal dan `Create an account` sebagai CTA member.
- Preview Race Control menampilkan kontrol peta/timeline visual yang jelas dan accessible labels;
  elemen preview bersifat representasional, bukan kontrol simulasi sebenarnya.
- Dashboard `npm run check` PASS (28 tests); `npm run build` PASS.

## Brand identity foundation

- Skill Brand dipakai untuk membentuk source of truth `docs/brand-guidelines.md`, berserta portable
  JSON/CSS token di `assets/`.
- Keputusan kerja: GPS Tracker BHEP, promise _Live position. Clear decisions._, voice calm/precise/
  encouraging/respectful, dan visual light-first Signal Red + Event Black + Graphite.
- Nama komersial, logo final, dan library foto tidak dipalsukan sebagai final; semuanya tercatat sebagai
  keputusan terbuka. Brand context extractor memverifikasi palette, Inter typography, personality,
  dan core attributes dapat dibaca dari guideline.

## Public Live Map directory refinement

- Referensi pengguna mengonfirmasi pola direktori: hero Live Maps diikuti grid kartu event.
- `/public` kini memberi orientasi publik melalui hero biru-putih BHEP dan directory event sintetis;
  tidak ada visual, foto, merek, atau data dari referensi yang digunakan.
- Tautan event public yang sebenarnya tetap membutuhkan parameter event dan menjaga projection data
  privacy-protected. Hanya kartu yang eksplisit bertuliskan demo yang membuka Race Control simulasi.
- Copy hero landing dan public ditetapkan pada ukuran body 19px desktop, warna terang berkontras tinggi,
  dan 16px responsif di mobile.
- Dashboard `npm run check` PASS (28 tests); `npm run build` PASS.

## Access entry points

- Landing dan footer menampilkan Log in serta Sign up. `/login` menyediakan form akses UI; `/signup`
  menjelaskan dua jalur aman: QR participant activation atau request staff invitation.
- CR-003 mencatat bahwa login wiring dashboard dan provisioning invitation tetap backend/auth task;
  UI tidak memberi kesan akses staff dapat didaftarkan secara terbuka.

## Related

- [[Landing-Page-Navigation]]
- [[Phase-17-Development]]
- [[CR-002-ui-language-english]]
