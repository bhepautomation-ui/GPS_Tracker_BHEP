# Mobile App

App peserta & panitia lapangan (Android/iOS). Spec: `../../knowledge/Components/Mobile-App.md`.
Stack: Expo (SDK 57) + React Native.

```bash
cp .env.example .env   # isi EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY
npm install
npm start              # Expo dev server
```
Status: landing 2-mode + consent. TODO: aktivasi QR/BIB+PIN, peta, off-route, leaderboard, chat/darurat.
