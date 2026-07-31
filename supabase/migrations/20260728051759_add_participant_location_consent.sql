create table participant_location_consent (
  tracker_id uuid primary key references tracker(id) on delete cascade,
  consented_at timestamptz,
  revoked_at timestamptz,
  policy_version text not null default '2026-07-28',
  updated_at timestamptz not null default now()
);
alter table participant_location_consent enable row level security;

create or replace function set_participant_location_consent(p_consented boolean, p_policy_version text default '2026-07-28')
returns participant_location_consent language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_tracker_id uuid := participant_tracker_id(); v_result participant_location_consent;
begin
  if v_tracker_id is null then raise exception 'participant session required' using errcode = '42501'; end if;
  if length(coalesce(p_policy_version, '')) > 80 then raise exception 'invalid policy version' using errcode = '22023'; end if;
  insert into participant_location_consent (tracker_id, consented_at, revoked_at, policy_version)
  values (v_tracker_id, case when p_consented then now() else null end, case when p_consented then null else now() end, coalesce(nullif(p_policy_version, ''), '2026-07-28'))
  on conflict (tracker_id) do update set consented_at = case when p_consented then now() else participant_location_consent.consented_at end,
    revoked_at = case when p_consented then null else now() end, policy_version = excluded.policy_version, updated_at = now()
  returning * into v_result;
  return v_result;
end; $$;

revoke all on function set_participant_location_consent(boolean, text) from public, anon;
grant execute on function set_participant_location_consent(boolean, text) to authenticated;
revoke all on participant_location_consent from public, anon;
grant select on participant_location_consent to authenticated;
create policy participant_location_consent_self_read on participant_location_consent for select to authenticated using (tracker_id = participant_tracker_id());

create or replace function submit_participant_location(p_latitude double precision, p_longitude double precision, p_accuracy_m numeric default null, p_speed_kmh numeric default null, p_recorded_at timestamptz default now())
returns location_update language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_tracker_id uuid := participant_tracker_id(); v_location location_update;
begin
  if v_tracker_id is null then raise exception 'participant session required' using errcode = '42501'; end if;
  if not exists (select 1 from participant_location_consent where tracker_id = v_tracker_id and consented_at is not null and revoked_at is null) then raise exception 'location consent required' using errcode = '42501'; end if;
  if p_latitude is null or p_longitude is null or p_latitude not between -90 and 90 or p_longitude not between -180 and 180 then raise exception 'invalid coordinates' using errcode = '22023'; end if;
  if p_accuracy_m is not null and p_accuracy_m < 0 then raise exception 'invalid accuracy' using errcode = '22023'; end if;
  if p_speed_kmh is not null and p_speed_kmh < 0 then raise exception 'invalid speed' using errcode = '22023'; end if;
  if p_recorded_at is null or p_recorded_at > now() + interval '5 minutes' or p_recorded_at < now() - interval '24 hours' then raise exception 'invalid recorded time' using errcode = '22023'; end if;
  insert into location_update (tracker_id, position, latitude, longitude, accuracy_m, speed_kmh, recorded_at) values (v_tracker_id, ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography, p_latitude, p_longitude, p_accuracy_m, p_speed_kmh, p_recorded_at) returning * into v_location;
  update tracker set last_seen_at = greatest(coalesce(last_seen_at, '-infinity'::timestamptz), p_recorded_at), telemetry_status = case when p_recorded_at >= now() - interval '2 minutes' then 'fresh'::tracker_telemetry else telemetry_status end where id = v_tracker_id;
  return v_location;
end; $$;
