-- OPS-02: manual checkpoint confirmation is event-scoped and attributable.
create or replace function verify_checkpoint_manually(p_tracker_id uuid, p_checkpoint_id uuid)
returns checkpoint_progress language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_event_id uuid; v_progress checkpoint_progress;
begin
  select t.event_id into v_event_id from tracker t where t.id = p_tracker_id;
  if v_event_id is null then raise exception 'tracker not found' using errcode = 'P0002'; end if;
  if not is_staff() or not can_access_event(v_event_id) then raise exception 'not authorized' using errcode = '42501'; end if;
  if not exists (
    select 1 from checkpoint cp join route r on r.id = cp.route_id
      join event_category ec on ec.id = r.event_category_id
    where cp.id = p_checkpoint_id and ec.event_id = v_event_id
  ) then raise exception 'checkpoint not in tracker event' using errcode = '22023'; end if;
  insert into checkpoint_progress (tracker_id, checkpoint_id, manually_verified_at, verified_by)
    values (p_tracker_id, p_checkpoint_id, now(), auth.uid())
  on conflict (tracker_id, checkpoint_id) do update set manually_verified_at = excluded.manually_verified_at,
    verified_by = excluded.verified_by
  returning * into v_progress;
  return v_progress;
end;
$$;
revoke all on function verify_checkpoint_manually(uuid, uuid) from public, anon;
grant execute on function verify_checkpoint_manually(uuid, uuid) to authenticated;
