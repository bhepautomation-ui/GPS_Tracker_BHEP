-- OPS-01: atomic device assignment with history and event-scope authorization.
create or replace function assign_tracking_device(
  p_tracker_id uuid,
  p_device_id uuid,
  p_reason text default null
)
returns operational_assignment
language plpgsql security definer
set search_path = public, pg_catalog as $$
declare
  v_assignment operational_assignment;
begin
  if not is_staff() or not can_access_tracker(p_tracker_id) then
    raise exception 'not authorized for tracker assignment' using errcode = '42501';
  end if;
  if not exists (select 1 from tracking_device where id = p_device_id) then
    raise exception 'device not found' using errcode = 'P0002';
  end if;
  if exists (
    select 1 from operational_assignment oa
    where oa.device_id = p_device_id and oa.state = 'active'
      and not can_access_tracker(oa.tracker_id)
  ) then
    raise exception 'not authorized for current device assignment' using errcode = '42501';
  end if;

  update operational_assignment
    set state = 'unassigned', unassigned_at = now(), replacement_reason = coalesce(p_reason, replacement_reason)
    where state = 'active' and (tracker_id = p_tracker_id or device_id = p_device_id);

  insert into operational_assignment (tracker_id, device_id, state, assigned_by, replacement_reason)
    values (p_tracker_id, p_device_id, 'active', auth.uid(), p_reason)
    returning * into v_assignment;
  return v_assignment;
end;
$$;
revoke execute on function assign_tracking_device(uuid, uuid, text) from anon;
grant execute on function assign_tracking_device(uuid, uuid, text) to authenticated;
