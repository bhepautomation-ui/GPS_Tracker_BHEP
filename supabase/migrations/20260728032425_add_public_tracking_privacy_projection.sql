-- PUB-01: explicit public tracking policy and a privacy-safe projection.
-- Defaults are deliberately closed: an event and each participant must opt in.
alter table event
  add column public_tracking_enabled boolean not null default false,
  add column public_tracking_delay_seconds integer not null default 300
    check (public_tracking_delay_seconds between 120 and 900);

alter table tracker
  add column public_tracking_enabled boolean not null default false;

create table public_tracking_privacy_zone (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references event(id) on delete cascade,
  name text not null,
  zone geography(Polygon, 4326) not null,
  active_from timestamptz,
  active_until timestamptz,
  created_at timestamptz not null default now(),
  check (active_until is null or active_from is null or active_until > active_from)
);
create index public_tracking_privacy_zone_event_idx on public_tracking_privacy_zone (event_id);
alter table public_tracking_privacy_zone enable row level security;

create policy public_tracking_privacy_zone_staff_scoped on public_tracking_privacy_zone
  for all to authenticated
  using (can_access_event(event_id))
  with check (can_access_event(event_id));

-- Intentionally returns only a delayed, rounded last location. It does not expose raw telemetry,
-- device health, contacts, alerts, internal status, or any point inside an active privacy zone.
create or replace function get_public_event_tracking(
  p_event_id uuid,
  p_category_id uuid default null,
  p_search text default null
)
returns table (
  event_id uuid,
  event_name text,
  event_status event_status,
  category_id uuid,
  category_name text,
  tracker_id uuid,
  bib text,
  display_name text,
  public_status result_status,
  latitude double precision,
  longitude double precision,
  location_recorded_at timestamptz,
  last_update_minute timestamptz
)
language sql
security definer
set search_path = public, pg_catalog
as $$
  select e.id,
         e.name,
         e.status,
         ec.id,
         ec.name,
         t.id,
         t.bib,
         t.display_name,
         coalesce(pm.result_status, 'registered'::result_status),
         round(lu.latitude::numeric, 3)::double precision,
         round(lu.longitude::numeric, 3)::double precision,
         lu.recorded_at,
         date_trunc('minute', lu.recorded_at)
  from event e
  join event_category ec on ec.event_id = e.id
  join tracker t on t.event_id = e.id and t.event_category_id = ec.id
  left join participant_metrics pm on pm.tracker_id = t.id
  join lateral (
    select l.*
    from location_update l
    where l.tracker_id = t.id
      and l.recorded_at <= now() - make_interval(secs => e.public_tracking_delay_seconds)
    order by l.recorded_at desc, l.id desc
    limit 1
  ) lu on true
  where e.id = p_event_id
    and e.public_tracking_enabled
    and t.public_tracking_enabled
    and t.role = 'participant'
    and (p_category_id is null or ec.id = p_category_id)
    and (coalesce(trim(p_search), '') = ''
         or t.bib ilike '%' || trim(p_search) || '%'
         or t.display_name ilike '%' || trim(p_search) || '%')
    and not exists (
      select 1
      from public_tracking_privacy_zone pz
      where pz.event_id = e.id
        and (pz.active_from is null or pz.active_from <= lu.recorded_at)
        and (pz.active_until is null or pz.active_until > lu.recorded_at)
        and st_covers(pz.zone, st_setsrid(st_makepoint(lu.longitude, lu.latitude), 4326)::geography)
    )
  order by ec.name, t.bib nulls last, t.display_name;
$$;

revoke execute on function get_public_event_tracking(uuid, uuid, text) from public;
grant execute on function get_public_event_tracking(uuid, uuid, text) to anon, authenticated;
