# Dashboard (Web)

Web dashboard panitia (desktop/tablet). Spec: `../../knowledge/Components/Dashboard-UI.md`.
Stack: React + Vite + Vanilla CSS (dark mode, Inter/Outfit) + Leaflet/OSM + Supabase.

```bash
cp .env.example .env   # isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm install
npm run dev            # http://localhost:5173
```
Status: shell + peta Leaflet jalan. TODO: subscribe Realtime, marker, panel alert, replay, export.
