create or replace function get_field_checkpoint_workspace(p_event_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  if not can_access_event(p_event_id) then raise exception 'event access denied' using errcode = '42501'; end if;
  return jsonb_build_object(
    'trackers', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'bib', t.bib, 'name', t.display_name) order by t.bib)
      from tracker t where t.event_id = p_event_id and t.role = 'participant'), '[]'::jsonb),
    'checkpoints', coalesce((select jsonb_agg(jsonb_build_object('id', cp.id, 'name', cp.name, 'sequence', cp.sequence) order by cp.sequence)
      from checkpoint cp join route r on r.id = cp.route_id join event_category ec on ec.id = r.event_category_id where ec.event_id = p_event_id), '[]'::jsonb)
  );
end;
$$;

revoke all on function get_field_checkpoint_workspace(uuid) from public, anon;
grant execute on function get_field_checkpoint_workspace(uuid) to authenticated;
