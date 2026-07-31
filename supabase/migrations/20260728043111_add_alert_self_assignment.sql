-- OPS-02: a staff member can explicitly take ownership of an alert inside the
-- event they operate. Assignment remains auditable and cannot target another event.
alter table operational_alert
  add column assigned_to uuid references app_user(id) on delete set null;
create index operational_alert_assigned_to_idx on operational_alert (event_id, assigned_to)
  where state <> 'resolved';

create or replace function assign_operational_alert_to_self(
  p_alert_id uuid,
  p_note text default null
)
returns operational_alert
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_alert operational_alert;
begin
  select * into v_alert from operational_alert where id = p_alert_id for update;
  if not found then raise exception 'alert not found' using errcode = 'P0002'; end if;
  if not is_staff() or not can_access_event(v_alert.event_id) then
    raise exception 'not authorized for alert' using errcode = '42501';
  end if;
  if v_alert.state = 'resolved' then
    raise exception 'resolved alert cannot be assigned' using errcode = '22023';
  end if;
  update operational_alert
    set assigned_to = auth.uid(),
        state = case when state = 'new' then 'in_progress'::alert_state else state end,
        acknowledged_by = coalesce(acknowledged_by, auth.uid()),
        handling_note = coalesce(p_note, handling_note),
        updated_at = now()
    where id = p_alert_id returning * into v_alert;
  return v_alert;
end;
$$;
revoke all on function assign_operational_alert_to_self(uuid, text) from public, anon;
grant execute on function assign_operational_alert_to_self(uuid, text) to authenticated;
