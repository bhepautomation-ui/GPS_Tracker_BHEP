---
title: Real Supabase Auth (email+password) untuk Dashboard Sign-in
type: session
date: 2026-08-14
tags: [auth, supabase, session, security]
---

# Real Supabase Auth (email+password) untuk Dashboard Sign-in

## Ringkasan

Mengganti dua fasad auth client-side (`AccessPage.tsx` yang cuma `setTimeout` 700ms lalu
hard-navigate, dan `OrganizerWorkspace.tsx` yang punya gerbang terpisah via
`sessionStorage['org-staff']`) dengan satu sesi Supabase Auth nyata yang dipakai bersama.
Ini menutup item Critical prioritas teratas di `Current-State.md`: *"auth web nyata"*.

## Yang berubah

- **`apps/dashboard/src/lib/auth.tsx` (baru)** — `AuthProvider`/`useAuth()` context. Subscribe
  ke `supabase.auth.onAuthStateChange`, lalu fetch baris `app_user` (`full_name`, `role`)
  yang cocok dengan `session.user.id`. `signOut()` helper dipakai bersama.
- **`supabase/migrations/20260814090000_add_app_user_signup_trigger.sql` (baru)** — trigger
  `SECURITY DEFINER` di `auth.users` yang auto-insert baris `app_user` saat signup (tidak ada
  policy INSERT untuk self-insert dari client, jadi trigger adalah pola standar Supabase untuk
  ini). `role` tetap default kolom (`'operator'`), tidak ada role picker di UI signup.
- **`AccessPage.tsx`** — login pakai `signInWithPassword`, signup pakai `signUp` (+
  `options.data.full_name`). Validasi client-side `validateAccess()` existing dipertahankan
  sebagai gate pertama. Signup tanpa session langsung (confirmation email aktif) menampilkan
  pesan "check your email" alih-alih navigate.
- **`OrganizerWorkspace.tsx`** — fasad `OrganizerSignIn` + gerbang `sessionStorage` dihapus
  total. Guard sekarang baca `useAuth()`: loading → `StatePanel`, tidak ada session →
  redirect `/login`, ada session → render workspace, `onSignOut` dipasang ke `signOut()` bersama.
- **`App.tsx`** — `/dashboard` (`RaceControl`) yang sebelumnya *tanpa guard sama sekali*
  (meski ada komentar "Staff-only") sekarang dibungkus guard inline yang sama.
- **`SiteNav.tsx`** — menu "Sign up / Log in" statis berubah jadi kondisional: kalau ada
  session, tampilkan nama/email + "Sign out"; kalau tidak, link login/signup seperti biasa.

## Bug nyata yang ditemukan & diperbaiki

Race condition di `auth.tsx`: implementasi awal hanya menandai user "signed-in" *setelah*
fetch profil `app_user` selesai. Supabase asli memicu listener `onAuthStateChange` sebagai
bagian dari eksekusi `signUp()`/`signInWithPassword()`, **sebelum** promise-nya resolve — jadi
ada jendela waktu di mana route guard bisa melihat `session: null` sesaat setelah sign-in
sukses dan memantulkan user balik ke `/login` sebelum profil selesai dimuat. Diperbaiki dengan
menandai `session` segera saat auth event diterima; `appUser` menyusul async terpisah. Ini
bukan sekadar flakiness test — ini bug produksi nyata yang baru ketahuan waktu menulis test
yang mock efek sampingnya dengan benar.

## Verifikasi

- `npm run check` (typecheck + vitest) di `apps/dashboard`: **73/73 test PASS**.
- `npm run build`: PASS, tidak ada regresi bundle.
- **Belum bisa diverifikasi**: apply migration ke project remote `dxjwwyklsektdmhgfvxx` — MCP
  connector `supabase-gps` masih `Unauthorized` saat dicoba ulang sesi ini. Berarti juga belum
  ada advisor security check pasca-migration dan belum ada smoke test signup→login end-to-end
  nyata terhadap DB. Migration file sudah siap, tinggal apply begitu connector pulih.

## Governance

- Commit `2e19d9b` — kode + migration file (belum termasuk `Co-Authored-By` trailer, oversight,
  tidak di-amend).
- Scope sengaja dibatasi: tidak menyentuh RLS anon-read demo `/public`/`/events` (item backlog
  terpisah), tidak menyentuh `event_staff_assignment`/`can_access_event()` role-aware RLS (juga
  backlog terpisah), tidak ada password-reset flow (tidak diminta).

## Next step

- User reconnect `supabase-gps` MCP connector → apply migration → jalankan advisor security
  check → smoke test signup/login manual terhadap DB nyata.
- Setelah itu, item Critical berikutnya di `Current-State.md` adalah role-aware RLS
  (`can_access_event()` masih abaikan `assignment_role`).
