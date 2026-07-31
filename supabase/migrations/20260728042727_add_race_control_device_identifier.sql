-- RC-01: make the active device identifier searchable in the bounded staff
-- snapshot without granting the dashboard direct access to device inventory.
create or replace function get_race_control_snapshot(p_event_id uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_result jsonb;
begin
  if not is_staff() or not can_access_event(p_event_id) then
    raise exception 'not authorized for event dashboard' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'trackers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'bib', t.bib, 'name', t.display_name,
        'deviceIdentifier', d.imei, 'categoryName', coalesce(ec.name, 'Uncategorized'),
        'latitude', l.latitude, 'longitude', l.longitude,
        'speedKmh', coalesce(l.speed_kmh, 0), 'battery', coalesce(l.battery_level, 0),
        'lastSeenAt', coalesce(l.recorded_at, t.last_seen_at),
        'telemetryStatus', t.telemetry_status, 'offRoute', coalesce(pm.is_off_route, false),
        'resultStatus', coalesce(pm.result_status, 'registered'::result_status),
        'progress', case when coalesce(r.total_distance_m, 0) > 0 then least(1, greatest(0, coalesce(pm.distance_m, 0) / r.total_distance_m)) else 0 end
      ) order by t.bib nulls last, t.display_name)
      from tracker t
      left join event_category ec on ec.id = t.event_category_id
      left join route r on r.event_category_id = t.event_category_id
      left join participant_metrics pm on pm.tracker_id = t.id
      left join lateral (
        select td.imei from operational_assignment oa
        join tracking_device td on td.id = oa.device_id
        where oa.tracker_id = t.id and oa.state = 'active'
        order by oa.assigned_at desc limit 1
      ) d on true
      left join lateral (
        select lu.latitude, lu.longitude, lu.speed_kmh, lu.battery_level, lu.recorded_at
        from location_update lu where lu.tracker_id = t.id
        order by lu.recorded_at desc, lu.id desc limit 1
      ) l on true
      where t.event_id = p_event_id
    ), '[]'::jsonb),
    'alerts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id, 'kind', a.kind, 'severity', a.severity, 'state', a.state,
        'trackerId', a.tracker_id, 'bib', coalesce(t.bib, '—'), 'message', coalesce(a.message, ''),
        'createdAtMs', floor(extract(epoch from a.created_at) * 1000), 'updatedAtMs', floor(extract(epoch from a.updated_at) * 1000)
      ) order by a.created_at desc)
      from operational_alert a left join tracker t on t.id = a.tracker_id
      where a.event_id = p_event_id
    ), '[]'::jsonb),
    'routes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'name', coalesce(r.name, ec.name, 'Route'),
        'categoryName', coalesce(ec.name, 'Uncategorized'),
        'geometry', ST_AsGeoJSON(r.geom::geometry)::jsonb,
        'checkpoints', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', cp.id, 'name', coalesce(cp.name, 'Checkpoint ' || cp.sequence),
            'sequence', cp.sequence, 'latitude', ST_Y(cp.location::geometry),
            'longitude', ST_X(cp.location::geometry)
          ) order by cp.sequence) from checkpoint cp where cp.route_id = r.id
        ), '[]'::jsonb)
      ) order by ec.name, r.name)
      from route r join event_category ec on ec.id = r.event_category_id
      where ec.event_id = p_event_id and r.geom is not null
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function get_race_control_snapshot(uuid) from public, anon;
grant execute on function get_race_control_snapshot(uuid) to authenticated;
