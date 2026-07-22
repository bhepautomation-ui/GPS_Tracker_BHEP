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
tanpa Supabase, tanpa perangkat GPS**. `.env` hanya diperlukan untuk mode data nyata
(`SupabaseDataSource`, menyusul).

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

Status: baseline tooling siap (Task 1). Shell + peta Leaflet + marker realtime dasar.
Berikutnya: design token, panel tracker/alert, KPI, kontrol simulasi (Task 2–12).
