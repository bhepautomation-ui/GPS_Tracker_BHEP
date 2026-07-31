# Dashboard (Web)

Web dashboard panitia (desktop/tablet). Spec: `../../knowledge/Components/Dashboard-UI.md`.
Stack: React + Vite + Vanilla CSS (dark mode, Inter/Outfit) + Leaflet/OSM.

## Menjalankan

```bash
nvm use            # Node 22 (lihat .nvmrc)
npm install
npm run dev        # http://localhost:5173
```

**Demo simulasi tidak butuh secret.** Dashboard demo memakai simulator lokal
(`TrackerDataSource` → `SimulationDataSource`), jadi berjalan penuh **tanpa `.env`,
tanpa Supabase, tanpa perangkat GPS**. Isi `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan
`VITE_RACE_CONTROL_EVENT_ID` untuk mode data nyata (`SupabaseDataSource`); akun staff harus memiliki
assignment ke event tersebut.

## Scripts

| Command | Fungsi |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (watch) |
| `npm run test -- --run` | Vitest sekali jalan |
| `npm run check` | typecheck + lint + test (gerbang CI lokal) |

Status: Phase 17 masih berjalan. Dashboard internal tetap memakai simulator lokal; kontrol reset dan
emergency meminta konfirmasi. Public map tersedia pada `/public?event=<uuid>` dan hanya membaca RPC
projection yang sudah menerapkan opt-in, delay, pembulatan lokasi, dan privacy zone. Isi
`VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY` (publishable/anon key, bukan service role) untuk
memuat public map dari remote.
