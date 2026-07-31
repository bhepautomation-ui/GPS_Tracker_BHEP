-- Participant mobile may only submit a location for the tracker bound in app_metadata.
create or replace function submit_participant_location(
  p_latitude double precision,
  p_longitude double precision,
  p_accuracy_m numeric default null,
  p_speed_kmh numeric default null,
  p_recorded_at timestamptz default now()
)
returns location_update
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_tracker_id uuid := participant_tracker_id();
  v_location location_update;
begin
  if v_tracker_id is null then
    raise exception 'participant session required' using errcode = '42501';
  end if;
  if p_latitude is null or p_longitude is null or p_latitude not between -90 and 90 or p_longitude not between -180 and 180 then
    raise exception 'invalid coordinates' using errcode = '22023';
  end if;
  if p_accuracy_m is not null and p_accuracy_m < 0 then
    raise exception 'invalid accuracy' using errcode = '22023';
  end if;
  if p_speed_kmh is not null and p_speed_kmh < 0 then
    raise exception 'invalid speed' using errcode = '22023';
  end if;
  if p_recorded_at is null or p_recorded_at > now() + interval '5 minutes' or p_recorded_at < now() - interval '24 hours' then
    raise exception 'invalid recorded time' using errcode = '22023';
  end if;

  insert into location_update (tracker_id, position, latitude, longitude, accuracy_m, speed_kmh, recorded_at)
  values (v_tracker_id, ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography,
    p_latitude, p_longitude, p_accuracy_m, p_speed_kmh, p_recorded_at)
  returning * into v_location;

  update tracker set last_seen_at = greatest(coalesce(last_seen_at, '-infinity'::timestamptz), p_recorded_at), telemetry_status = 'fresh'
  where id = v_tracker_id;
  return v_location;
end;
$$;

revoke all on function submit_participant_location(double precision, double precision, numeric, numeric, timestamptz) from public, anon;
grant execute on function submit_participant_location(double precision, double precision, numeric, numeric, timestamptz) to authenticated;
