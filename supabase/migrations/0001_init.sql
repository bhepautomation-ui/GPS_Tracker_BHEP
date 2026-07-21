-- ============================================================================
-- GPS Tracker Event App — Initial Schema (MVP)
-- Migration: 0001_init
-- Sumber spesifikasi: knowledge/Components/Supabase-Backend.md, ADR-001
-- ============================================================================
-- Catatan: dijalankan di Supabase (PostgreSQL). Realtime diaktifkan per-tabel
-- di bagian akhir. RLS di-enable; policy detail menyusul di migration terpisah
-- (0002) setelah alur Auth peserta (BIB+PIN) & panitia (email) difinalkan.
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "postgis";

-- ---------------------------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------------------------
create type tracker_role       as enum ('participant', 'medical', 'sweeper', 'marshal', 'committee');
create type tracker_telemetry  as enum ('fresh', 'delayed', 'stale', 'offline', 'critical');
create type result_status      as enum ('registered', 'started', 'finished', 'dnf', 'dns', 'dq');
create type finalization_state as enum ('provisional', 'official');
create type event_status       as enum ('draft', 'active', 'finished', 'archived');
create type alert_severity     as enum ('info', 'warning', 'critical');
create type alert_kind         as enum ('off_route', 'offline', 'cot', 'emergency', 'help_request', 'backfill', 'telemetry_delay');
create type alert_state        as enum ('new', 'acknowledged', 'in_progress', 'resolved');
create type quick_help_kind    as enum ('emergency_medical', 'need_medical', 'bike_broken', 'lost', 'need_sweeper', 'other');
create type device_protocol    as enum ('traccar', 'coban', 'jt808', 'gt06', 'nmea', 'http_json', 'other');
create type assignment_state   as enum ('active', 'unassigned', 'replaced');

-- ---------------------------------------------------------------------------
-- CORE ENTITIES
-- ---------------------------------------------------------------------------

create table event (
  id                    uuid primary key default uuid_generate_v4(),
  name                  text not null,
  location_name         text,                                   -- mis. Antasari Place
  starts_at             timestamptz not null,
  ends_at               timestamptz not null,
  status                event_status not null default 'draft',
  -- parameter global
  data_retention_days   int not null default 30,                -- retensi raw location & chat
  dns_tolerance_minutes int not null default 30,                -- batas auto-DNS setelah start
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table event_category (
  id                 uuid primary key default uuid_generate_v4(),
  event_id           uuid not null references event(id) on delete cascade,
  name               text not null,                             -- "UCC 200K", "UCC 100K"
  start_at           timestamptz,                               -- mass-start per kategori
  finalized_state    finalization_state not null default 'provisional',
  finalized_at       timestamptz,
  finalized_by       uuid,                                      -- app_user.id (Super Admin)
  revision           int not null default 0,                    -- naik tiap re-open Official
  created_at         timestamptz not null default now()
);

create table route (
  id                  uuid primary key default uuid_generate_v4(),
  event_category_id   uuid not null references event_category(id) on delete cascade,
  name                text,
  geom                geography(LineString, 4326),              -- geometri jalur dari GPX
  total_distance_m    numeric,                                  -- total jarak (meter)
  offroute_tolerance_m int not null default 100,                -- >100m = off-route
  gpx_storage_path    text,                                     -- Supabase Storage
  created_at          timestamptz not null default now()
);

create table checkpoint (
  id                 uuid primary key default uuid_generate_v4(),
  route_id           uuid not null references route(id) on delete cascade,
  sequence           int not null,                              -- urutan pos
  name               text,
  location           geography(Point, 4326) not null,
  detect_radius_m    int not null default 30,                   -- radius deteksi otomatis
  cut_off_time       timestamptz,                               -- COT absolut
  unique (route_id, sequence)
);

-- Akun panitia/admin (Supabase Auth email+password). Peserta TIDAK pakai tabel ini.
create table app_user (
  id          uuid primary key,                                 -- = auth.users.id
  full_name   text,
  role        text not null default 'operator',                 -- super_admin | admin_event | field_staff | operator
  created_at  timestamptz not null default now()
);

create table tracker (
  id                 uuid primary key default uuid_generate_v4(),
  event_id           uuid not null references event(id) on delete cascade,
  event_category_id  uuid references event_category(id) on delete set null,
  role               tracker_role not null default 'participant',
  bib                text,                                      -- nomor peserta (null utk non-peserta)
  display_name       text not null,
  phone              text,
  telemetry_status   tracker_telemetry not null default 'offline',
  last_seen_at       timestamptz,
  created_at         timestamptz not null default now(),
  unique (event_id, bib)
);

create table tracking_device (
  id                uuid primary key default uuid_generate_v4(),
  imei              text,
  sim_number        text,
  protocol          device_protocol not null default 'other',
  label             text,
  is_spare          boolean not null default false,
  created_at        timestamptz not null default now(),
  unique (imei)
);

-- Riwayat assignment perangkat fisik -> tracker (mendukung re-assignment/audit)
create table operational_assignment (
  id                    uuid primary key default uuid_generate_v4(),
  tracker_id            uuid not null references tracker(id) on delete cascade,
  device_id             uuid not null references tracking_device(id) on delete cascade,
  state                 assignment_state not null default 'active',
  assigned_at           timestamptz not null default now(),
  assigned_by           uuid references app_user(id),
  unassigned_at         timestamptz,
  replaced_by_device_id uuid references tracking_device(id),
  replacement_reason    text
);

-- Auth peserta: BIB + PIN (hash) + aktivasi via QR/link sekali pakai
create table participant_auth (
  tracker_id       uuid primary key references tracker(id) on delete cascade,
  pin_hash         text,                                        -- crypt() bcrypt
  activation_token text unique,                                 -- sekali pakai
  activated_at     timestamptz,
  device_binding   text,                                        -- id device HP terikat
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- TRANSACTIONAL / TELEMETRY
-- ---------------------------------------------------------------------------

create table location_update (
  id                     bigint generated always as identity primary key,
  tracker_id             uuid not null references tracker(id) on delete cascade,
  device_id              uuid references tracking_device(id) on delete set null,
  position               geography(Point, 4326) not null,
  latitude               double precision not null,
  longitude              double precision not null,
  accuracy_m             numeric,
  speed_kmh              numeric,
  heading                numeric,                               -- 0-360
  battery_level          int,                                   -- %
  recorded_at            timestamptz not null,                  -- waktu di perangkat
  received_at            timestamptz not null default now(),    -- waktu di gateway
  ingestion_delay_seconds int,
  is_backfill            boolean not null default false,        -- delay > 15s
  backfill_received_at   timestamptz
);
create index location_update_tracker_time_idx on location_update (tracker_id, recorded_at desc);
create index location_update_received_idx on location_update (received_at desc);

create table checkpoint_progress (
  id                   uuid primary key default uuid_generate_v4(),
  tracker_id           uuid not null references tracker(id) on delete cascade,
  checkpoint_id        uuid not null references checkpoint(id) on delete cascade,
  gps_detected_at      timestamptz,                             -- otomatis via radius
  manually_verified_at timestamptz,                             -- pos marshal
  verified_by          uuid references app_user(id),
  unique (tracker_id, checkpoint_id)
);

create table participant_metrics (
  tracker_id        uuid primary key references tracker(id) on delete cascade,
  distance_m        numeric default 0,
  avg_speed_kmh     numeric,
  eta               timestamptz,
  is_off_route      boolean not null default false,
  moving            boolean not null default false,
  result_status     result_status not null default 'registered',
  started_at        timestamptz,
  finished_at       timestamptz,                                -- finish riil
  time_penalty_seconds int not null default 0,
  final_time_seconds   int,                                     -- finish + penalti
  rank_in_category  int,
  updated_at        timestamptz not null default now()
);

-- Audit override manual status hasil (Finished/DNF/DNS/DQ)
create table result_override (
  id             uuid primary key default uuid_generate_v4(),
  tracker_id     uuid not null references tracker(id) on delete cascade,
  new_status     result_status not null,
  reason         text not null,
  admin_id       uuid references app_user(id),
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ALERTS
-- ---------------------------------------------------------------------------

create table operational_alert (
  id                 uuid primary key default uuid_generate_v4(),
  event_id           uuid not null references event(id) on delete cascade,
  tracker_id         uuid references tracker(id) on delete set null,
  kind               alert_kind not null,
  severity           alert_severity not null,
  state              alert_state not null default 'new',
  message            text,
  last_position      geography(Point, 4326),                    -- posisi terakhir saat alert
  telemetry_snapshot tracker_telemetry,
  previous_alert_id  uuid references operational_alert(id),     -- re-triggering (occurrence)
  acknowledged_by    uuid references app_user(id),
  handling_note      text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index operational_alert_open_idx on operational_alert (event_id, state, severity);

-- ---------------------------------------------------------------------------
-- CHAT
-- ---------------------------------------------------------------------------

create table chat_thread (
  id           uuid primary key default uuid_generate_v4(),
  event_id     uuid not null references event(id) on delete cascade,
  tracker_a    uuid not null references tracker(id) on delete cascade,  -- peserta
  tracker_b    uuid not null references tracker(id) on delete cascade,  -- petugas
  created_at   timestamptz not null default now(),
  unique (tracker_a, tracker_b)
);

create table chat_message (
  id               uuid primary key default uuid_generate_v4(),
  thread_id        uuid not null references chat_thread(id) on delete cascade,
  sender_tracker_id uuid not null references tracker(id) on delete cascade,
  body             text,
  quick_help_type  quick_help_kind,                            -- null = pesan biasa
  shared_position  geography(Point, 4326),                     -- share lokasi
  created_at       timestamptz not null default now()
);
create index chat_message_thread_idx on chat_message (thread_id, created_at);

-- ---------------------------------------------------------------------------
-- REALTIME (marker peta, alert, chat) — publikasikan ke Supabase Realtime
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table location_update;
alter publication supabase_realtime add table participant_metrics;
alter publication supabase_realtime add table operational_alert;
alter publication supabase_realtime add table chat_message;
alter publication supabase_realtime add table tracker;

-- ---------------------------------------------------------------------------
-- RLS: enable (policy detail di migration 0002)
-- ---------------------------------------------------------------------------
alter table event                  enable row level security;
alter table event_category         enable row level security;
alter table route                  enable row level security;
alter table checkpoint             enable row level security;
alter table tracker                enable row level security;
alter table tracking_device        enable row level security;
alter table operational_assignment enable row level security;
alter table participant_auth       enable row level security;
alter table location_update        enable row level security;
alter table checkpoint_progress    enable row level security;
alter table participant_metrics    enable row level security;
alter table result_override        enable row level security;
alter table operational_alert      enable row level security;
alter table chat_thread            enable row level security;
alter table chat_message           enable row level security;
