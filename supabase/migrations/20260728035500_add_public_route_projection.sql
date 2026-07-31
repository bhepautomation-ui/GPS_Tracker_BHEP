-- PUB-01: public map gets only route geometry for an explicitly public event.
create or replace function get_public_event_routes(p_event_id uuid)
returns table (route_id uuid, category_id uuid, category_name text, route_name text, geometry jsonb)
language sql security definer set search_path = public, pg_catalog as $$
  select r.id, ec.id, ec.name, coalesce(r.name, ec.name), st_asgeojson(r.geom::geometry)::jsonb
  from event e join event_category ec on ec.event_id = e.id join route r on r.event_category_id = ec.id
  where e.id = p_event_id and e.public_tracking_enabled and r.geom is not null
  order by ec.name, r.name nulls last
$$;
revoke all on function get_public_event_routes(uuid) from public;
grant execute on function get_public_event_routes(uuid) to anon, authenticated;
