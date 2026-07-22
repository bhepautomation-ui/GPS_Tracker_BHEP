-- ============================================================================
-- RLS Policies + Result-Logic Triggers + Advisor Remediation
-- Migration: 0003_rls_policies
-- Sumber: knowledge/Components/Supabase-Backend.md, temuan advisor (Current-State.md)
-- ============================================================================
-- Model auth:
--   • Panitia/Admin  → Supabase Auth (email+password), baris di `app_user`
--                      dengan app_user.id = auth.uid(). Role: super_admin |
--                      admin_event | field_staff | operator.
--   • Peserta        → custom BIB+PIN (participant_auth), BUKAN Supabase Auth user.
--
-- ⚠️ PARTICIPANT RLS DITUNDA: peserta belum punya sesi/JWT Supabase, jadi policy
--    baca/tulis peserta belum bisa ditulis benar. Menunggu keputusan (ADR) cara
--    peserta mendapat JWT (custom claim `tracker_id` via edge function, atau tetap
--    lewat service_role di backend). Saat ini peserta tidak mengakses DB langsung
--    (mobile belum dibangun). Ingestion menulis via service_role (bypass RLS).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- A. Advisor remediation
-- ---------------------------------------------------------------------------
-- ERROR: app_user RLS disabled (kelewat di 0001).
alter table app_user enable row level security;

-- WARN: purge_expired_event_data — SECURITY DEFINER callable oleh anon/authenticated
--       + search_path mutable.
revoke execute on function purge_expired_event_data() from anon, authenticated;
alter function purge_expired_event_data() set search_path = public, pg_catalog;

-- Catatan: spatial_ref_sys (tabel sistem PostGIS) sengaja TIDAK di-RLS — dimiliki
-- extension, umum diterima low-risk. postgis di schema public juga known low-priority.

-- ---------------------------------------------------------------------------
-- B. Role helpers (SECURITY DEFINER → bypass RLS app_user, hindari rekursi)
-- ---------------------------------------------------------------------------
create or replace function current_app_role()
returns text language sql stable security definer
set search_path = public, pg_catalog as $$
  select role from app_user where id = auth.uid()
$$;

create or replace function is_staff()
returns boolean language sql stable security definer
set search_path = public, pg_catalog as $$
  select exists (select 1 from app_user where id = auth.uid())
$$;

-- ---------------------------------------------------------------------------
-- C. app_user policies
-- ---------------------------------------------------------------------------
create policy app_user_self_read on app_user
  for select to authenticated using (id = auth.uid());

create policy app_user_super_admin_all on app_user
  for all to authenticated
  using (current_app_role() = 'super_admin')
  with check (current_app_role() = 'super_admin');

-- ---------------------------------------------------------------------------
-- D. Panitia policies — staff (app_user manapun) full access data operasional.
--    Granularitas per-role (admin_event vs field_staff) menyusul saat dibutuhkan.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'event','event_category','route','checkpoint','tracker','tracking_device',
    'operational_assignment','participant_auth','checkpoint_progress',
    'participant_metrics','result_override','operational_alert',
    'chat_thread','chat_message','location_update'
  ] loop
    execute format(
      'create policy %I on %I for all to authenticated using (is_staff()) with check (is_staff())',
      t || '_staff_all', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- D2. Demo anon read (VERTICAL SLICE) — dashboard pakai anon key tanpa login.
--     ponytail: demo-only. Data lokasi simulasi readable oleh siapa pun pemegang
--     anon key. GANTI dengan policy authenticated-panitia begitu login dashboard ada.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'tracker','location_update','participant_metrics','operational_alert'
  ] loop
    execute format(
      'create policy %I on %I for select to anon using (true)',
      t || '_demo_anon_read', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- E. Result logic: auto-start / auto-finish + final_time + rank_in_category
--    Trigger AFTER INSERT ON location_update.
--    ponytail: MVP pakai proximity ke titik start/finish rute (bukan line-crossing
--    sejati + urutan checkpoint). Knob radius di bawah butuh kalibrasi lapangan.
--    Recompute-rank O(n) per finish → OK skala demo (20–30 tracker).
-- ---------------------------------------------------------------------------
create or replace function apply_participant_progress()
returns trigger language plpgsql security definer
set search_path = public, pg_catalog as $$
declare
  v_role       tracker_role;
  v_cat        uuid;
  v_route_geom geography;
  v_cat_start  timestamptz;
  r_start_m    constant numeric := 50;  -- radius deteksi start (m) — kalibrasi
  r_finish_m   constant numeric := 50;  -- radius deteksi finish (m) — kalibrasi
  v_started    timestamptz;
  v_finished   timestamptz;
begin
  select t.role, t.event_category_id into v_role, v_cat
  from tracker t where t.id = new.tracker_id;

  if v_role is distinct from 'participant' or v_cat is null then
    return new;
  end if;

  select r.geom, coalesce(ec.start_at, e.starts_at)
    into v_route_geom, v_cat_start
  from event_category ec
  join event e on e.id = ec.event_id
  left join route r on r.event_category_id = ec.id
  where ec.id = v_cat;

  insert into participant_metrics (tracker_id) values (new.tracker_id)
    on conflict (tracker_id) do nothing;

  select started_at, finished_at into v_started, v_finished
  from participant_metrics where tracker_id = new.tracker_id;

  if v_route_geom is null then
    return new; -- rute belum diimpor → tak bisa deteksi start/finish
  end if;

  -- START: belum start, sudah lewat waktu start kategori, dekat titik start rute
  if v_started is null
     and (v_cat_start is null or new.recorded_at >= v_cat_start)
     and st_dwithin(new.position, st_startpoint(v_route_geom::geometry)::geography, r_start_m)
  then
    update participant_metrics
      set started_at = new.recorded_at, result_status = 'started',
          moving = true, updated_at = now()
      where tracker_id = new.tracker_id;
    return new;
  end if;

  -- FINISH: sudah start, belum finish, dekat titik finish rute
  if v_started is not null and v_finished is null
     and st_dwithin(new.position, st_endpoint(v_route_geom::geometry)::geography, r_finish_m)
  then
    update participant_metrics
      set finished_at = new.recorded_at,
          result_status = 'finished',
          final_time_seconds =
            greatest(0, extract(epoch from (new.recorded_at - v_started))::int)
            + time_penalty_seconds,
          moving = false, updated_at = now()
      where tracker_id = new.tracker_id;

    -- Recompute rank kategori (hanya finisher, final_time terkecil = rank 1)
    with ranked as (
      select pm.tracker_id,
             row_number() over (order by pm.final_time_seconds asc) rn
      from participant_metrics pm
      join tracker t on t.id = pm.tracker_id
      where t.event_category_id = v_cat
        and pm.result_status = 'finished'
        and pm.final_time_seconds is not null
    )
    update participant_metrics pm
      set rank_in_category = ranked.rn, updated_at = now()
      from ranked where pm.tracker_id = ranked.tracker_id;
  end if;

  return new;
end $$;

create trigger trg_participant_progress
  after insert on location_update
  for each row execute function apply_participant_progress();

-- ---------------------------------------------------------------------------
-- F. Auto-DNS: peserta tanpa telemetri start melewati toleransi (per event).
--    Cron tiap 5 menit (trigger insert tak cocok — DNS = ketiadaan data).
-- ---------------------------------------------------------------------------
create or replace function mark_dns_participants()
returns void language plpgsql security definer
set search_path = public, pg_catalog as $$
begin
  update participant_metrics pm
    set result_status = 'dns', updated_at = now()
  from tracker t
  join event_category ec on ec.id = t.event_category_id
  join event e on e.id = ec.event_id
  where pm.tracker_id = t.id
    and t.role = 'participant'
    and pm.started_at is null
    and pm.result_status = 'registered'
    and e.status = 'active'
    and now() > coalesce(ec.start_at, e.starts_at)
                + make_interval(mins => e.dns_tolerance_minutes);
end $$;

revoke execute on function mark_dns_participants() from anon, authenticated;

-- ---------------------------------------------------------------------------
-- G. Lockdown SECURITY DEFINER (advisor 0028/0029). Supabase default-privileges
--    auto-GRANT execute ke anon/authenticated pada tiap fungsi baru di public →
--    revoke eksplisit (revoke-from-public saja TIDAK cukup).
-- ---------------------------------------------------------------------------
-- Trigger fn: tak pernah dipanggil via RPC.
revoke execute on function apply_participant_progress() from anon, authenticated;
-- Helper RLS: cabut anon; authenticated DIPERTAHANKAN (dibutuhkan evaluasi policy).
revoke execute on function current_app_role() from anon;
revoke execute on function is_staff() from anon;

select cron.schedule('mark-dns-participants', '*/5 * * * *',
  $$select mark_dns_participants();$$);
