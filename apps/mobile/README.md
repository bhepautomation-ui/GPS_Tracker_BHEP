# Mobile App

App peserta & panitia lapangan (Android/iOS). Spec: `../../knowledge/Components/Mobile-App.md`.
Stack: Expo (SDK 57) + React Native.

```bash
cp .env.example .env   # isi EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm install
npm start              # Expo dev server
```
## Baseline saat ini

- Participant demo: entry, status/progress, checkpoint berikutnya, rute, bantuan darurat dengan
  konfirmasi, profil/privacy, dan bottom navigation.
- Semua nilai peserta/lokasi pada UI saat ini adalah data simulasi yang hanya dipakai untuk demo.
- Login BIB+PIN, peta native, background location, assignment event panitia, verifikasi checkpoint,
  dan emergency peserta telah terhubung ke kontrak backend. QR scanner native, chat, validasi perangkat
  nyata, serta UAT operasi tetap belum selesai; jangan dipakai sebagai aplikasi operasi produksi.

## Login peserta

- Isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada `.env`.
- Form BIB+PIN memanggil Edge Function `participant-login`, kemudian menyimpan sesi Auth dengan
  SecureStore pada perangkat native. Aplikasi tidak pernah memuat `service_role`.
- Untuk kompatibilitas proyek lama, `EXPO_PUBLIC_SUPABASE_ANON_KEY` masih diterima bila publishable
  key belum tersedia; ganti dengan publishable key sebelum release baru.

## Quality gate

```bash
npm run check            # TypeScript non-interaktif (sama dengan CI)
npx expo-doctor          # validasi dependensi/konfigurasi Expo lokal
```
