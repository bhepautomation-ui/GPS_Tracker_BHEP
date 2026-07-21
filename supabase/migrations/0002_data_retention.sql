-- ============================================================================
-- Data Lifecycle & Retention (MVP)
-- Migration: 0002_data_retention
-- Sumber: knowledge/Components/Supabase-Backend.md "Kebijakan Siklus Hidup & Retensi"
-- ============================================================================
-- Retensi: raw location_update + chat dihapus `data_retention_days` (default 30)
-- hari SETELAH event berstatus 'finished'. Summary/hasil disimpan permanen.
-- ============================================================================

create extension if not exists pg_cron;

-- Hapus data mentah untuk event yang selesai melewati ambang retensi.
create or replace function purge_expired_event_data()
returns void
language plpgsql
security definer
as $$
declare
  e record;
begin
  for e in
    select id, data_retention_days, ends_at
    from event
    where status = 'finished'
      and now() > ends_at + make_interval(days => data_retention_days)
  loop
    -- raw location updates
    delete from location_update lu
      using tracker t
     where lu.tracker_id = t.id
       and t.event_id = e.id;

    -- chat (message dulu baru thread via cascade)
    delete from chat_message m
      using chat_thread th
     where m.thread_id = th.id
       and th.event_id = e.id;

    delete from chat_thread where event_id = e.id;

    raise notice 'Purged raw location & chat for event %', e.id;
  end loop;
end;
$$;

-- Jadwalkan harian pukul 03:00 UTC.
select cron.schedule(
  'purge-expired-event-data',
  '0 3 * * *',
  $$select purge_expired_event_data();$$
);
