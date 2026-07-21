# Supabase Backend

Skema database, Auth, Realtime, Storage, dan retensi data. Spec: [`../knowledge/Components/Supabase-Backend.md`](../knowledge/Components/Supabase-Backend.md).

## Migrations
| File | Isi |
|---|---|
| `migrations/0001_init.sql` | Extension (postgis/pgcrypto), ENUM, seluruh tabel core + telemetri + alert + chat, index, publikasi Realtime, enable RLS. |
| `migrations/0002_data_retention.sql` | `pg_cron` job harian purge raw `location_update` + chat 30 hari pasca event `finished`. |

## Menjalankan (belum dikonfigurasi)
```bash
# opsi A — Supabase CLI (lokal)
supabase init
supabase start
supabase db reset          # apply semua migration

# opsi B — remote project
supabase link --project-ref <ref>
supabase db push
```

## TODO berikutnya
- `0003_rls_policies.sql` — policy RLS: peserta lihat data event sendiri (terbatas),
  panitia via `app_user.role`. Menunggu finalisasi alur Auth peserta (BIB+PIN).
- Fungsi/trigger: auto-start/finish detection (radius + garis), auto-DNS, hitung
  `final_time_seconds` & `rank_in_category`, set `is_backfill` saat ingestion.
- Seed data event Jakarta UCC + kategori.
