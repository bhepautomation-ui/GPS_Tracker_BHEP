-- OPS-02: enforce auditable operational alert lifecycle.
create or replace function transition_operational_alert(
  p_alert_id uuid,
  p_next_state alert_state,
  p_note text default null
)
returns operational_alert
language plpgsql security definer
set search_path = public, pg_catalog as $$
declare v_alert operational_alert;
begin
  select * into v_alert from operational_alert where id = p_alert_id for update;
  if not found then raise exception 'alert not found' using errcode = 'P0002'; end if;
  if not is_staff() or not can_access_event(v_alert.event_id) then
    raise exception 'not authorized for alert' using errcode = '42501';
  end if;
  if not (
    (v_alert.state = 'new' and p_next_state in ('acknowledged', 'in_progress', 'resolved')) or
    (v_alert.state = 'acknowledged' and p_next_state in ('in_progress', 'resolved')) or
    (v_alert.state = 'in_progress' and p_next_state = 'resolved')
  ) then
    raise exception 'invalid alert state transition % -> %', v_alert.state, p_next_state using errcode = '22023';
  end if;
  update operational_alert
    set state = p_next_state,
        acknowledged_by = case when p_next_state in ('acknowledged', 'in_progress', 'resolved') then auth.uid() else acknowledged_by end,
        handling_note = coalesce(p_note, handling_note), updated_at = now()
    where id = p_alert_id returning * into v_alert;
  return v_alert;
end;
$$;
revoke execute on function transition_operational_alert(uuid, alert_state, text) from anon;
grant execute on function transition_operational_alert(uuid, alert_state, text) to authenticated;
