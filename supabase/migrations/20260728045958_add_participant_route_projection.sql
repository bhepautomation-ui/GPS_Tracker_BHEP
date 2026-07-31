create or replace function get_participant_route()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_tracker_id uuid := participant_tracker_id();
  v_result jsonb;
begin
  if v_tracker_id is null then raise exception 'participant session required' using errcode = '42501'; end if;
  select jsonb_build_object(
    'id', r.id,
    'name', r.name,
    'totalDistanceM', r.total_distance_m,
    'geometry', case when r.geom is null then null else ST_AsGeoJSON(r.geom::geometry)::jsonb end,
    'checkpoints', coalesce((select jsonb_agg(jsonb_build_object(
      'id', cp.id, 'name', cp.name, 'sequence', cp.sequence,
      'latitude', ST_Y(cp.location::geometry), 'longitude', ST_X(cp.location::geometry), 'cutOffTime', cp.cut_off_time
    ) order by cp.sequence) from checkpoint cp where cp.route_id = r.id), '[]'::jsonb)
  ) into v_result
  from tracker t join route r on r.event_category_id = t.event_category_id
  where t.id = v_tracker_id
  limit 1;
  return v_result;
end;
$$;

revoke all on function get_participant_route() from public, anon;
grant execute on function get_participant_route() to authenticated;
