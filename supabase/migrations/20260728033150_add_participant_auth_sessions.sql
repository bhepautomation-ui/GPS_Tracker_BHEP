-- AUTH-02: participant sessions are Supabase Auth users scoped to one tracker.
-- Authorization reads app_metadata, never editable user_metadata.
alter table participant_auth
  add column auth_user_id uuid unique;

create table participant_login_attempt (
  id bigint generated always as identity primary key,
  fingerprint text not null,
  bib text not null,
  succeeded boolean not null,
  attempted_at timestamptz not null default now()
);
create index participant_login_attempt_fingerprint_idx
  on participant_login_attempt (fingerprint, attempted_at desc);
alter table participant_login_attempt enable row level security;

create or replace function participant_tracker_id()
returns uuid language sql stable security definer set search_path = public, pg_catalog as $$
  select case
    when coalesce(auth.jwt() -> 'app_metadata' ->> 'participant', 'false') = 'true'
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'tracker_id', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then (auth.jwt() -> 'app_metadata' ->> 'tracker_id')::uuid
  end
$$;
create or replace function participant_event_id()
returns uuid language sql stable security definer set search_path = public, pg_catalog as $$
  select t.event_id from tracker t where t.id = participant_tracker_id()
$$;
revoke execute on function participant_tracker_id(), participant_event_id() from anon;
grant execute on function participant_tracker_id(), participant_event_id() to authenticated;

-- Staff provisions a PIN. With an activation token, the PIN is not valid until the token is consumed.
create or replace function provision_participant_access(
  p_tracker_id uuid,
  p_pin text,
  p_activation_token text default null
)
returns void language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_event_id uuid;
begin
  if length(p_pin) < 6 or length(p_pin) > 128 then
    raise exception 'PIN must be 6-128 characters' using errcode = '22023';
  end if;
  select event_id into v_event_id from tracker where id = p_tracker_id and role = 'participant';
  if v_event_id is null then raise exception 'participant tracker not found' using errcode = 'P0002'; end if;
  if not is_staff() or not can_access_event(v_event_id) then raise exception 'not authorized' using errcode = '42501'; end if;
  insert into participant_auth (tracker_id, pin_hash, activation_token, activated_at)
  values (p_tracker_id, crypt(p_pin, gen_salt('bf', 10)), p_activation_token,
    case when p_activation_token is null then now() else null end)
  on conflict (tracker_id) do update set pin_hash = excluded.pin_hash,
    activation_token = excluded.activation_token,
    activated_at = excluded.activated_at,
    auth_user_id = null;
end;
$$;

-- Only an Edge Function using service_role calls this function. It emits no identity when invalid.
create or replace function verify_participant_pin(
  p_bib text,
  p_pin text,
  p_fingerprint text
)
returns table (tracker_id uuid, auth_user_id uuid)
language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_tracker_id uuid; v_auth_user_id uuid;
begin
  if length(coalesce(p_bib, '')) > 80 or length(coalesce(p_pin, '')) > 128
     or length(coalesce(p_fingerprint, '')) not between 32 and 128 then
    raise exception 'invalid credentials' using errcode = '22023';
  end if;
  if (select count(*) from participant_login_attempt
      where fingerprint = p_fingerprint and not succeeded and attempted_at > now() - interval '5 minutes') >= 5 then
    raise exception 'too many login attempts' using errcode = 'P0001';
  end if;
  select pa.tracker_id, pa.auth_user_id into v_tracker_id, v_auth_user_id
  from participant_auth pa join tracker t on t.id = pa.tracker_id
  where lower(t.bib) = lower(trim(p_bib)) and pa.activated_at is not null
    and pa.pin_hash = crypt(p_pin, pa.pin_hash)
  limit 1;
  insert into participant_login_attempt (fingerprint, bib, succeeded)
    values (p_fingerprint, left(lower(trim(p_bib)), 80), v_tracker_id is not null);
  if v_tracker_id is null then return; end if;
  return query select v_tracker_id, v_auth_user_id;
end;
$$;

create or replace function request_participant_help(p_kind quick_help_kind, p_message text default null)
returns operational_alert language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_tracker_id uuid := participant_tracker_id(); v_alert operational_alert;
begin
  if v_tracker_id is null then raise exception 'participant session required' using errcode = '42501'; end if;
  if length(coalesce(p_message, '')) > 1000 then raise exception 'message too long' using errcode = '22023'; end if;
  insert into operational_alert (event_id, tracker_id, kind, severity, message, last_position, telemetry_snapshot)
  select t.event_id, t.id,
    case when p_kind = 'emergency_medical' then 'emergency'::alert_kind else 'help_request'::alert_kind end,
    case when p_kind = 'emergency_medical' then 'critical'::alert_severity else 'warning'::alert_severity end,
    nullif(trim(p_message), ''),
    (select l.position from location_update l where l.tracker_id = t.id order by l.recorded_at desc, l.id desc limit 1),
    t.telemetry_status
  from tracker t where t.id = v_tracker_id returning * into v_alert;
  return v_alert;
end;
$$;

revoke all on function provision_participant_access(uuid, text, text),
  verify_participant_pin(text, text, text) from public, anon, authenticated;
grant execute on function provision_participant_access(uuid, text, text) to authenticated;
grant execute on function verify_participant_pin(text, text, text) to service_role;
revoke all on function request_participant_help(quick_help_kind, text) from public, anon;
grant execute on function request_participant_help(quick_help_kind, text) to authenticated;

drop policy if exists participant_tracker_self_read on tracker;
create policy participant_tracker_self_read on tracker for select to authenticated
  using (id = participant_tracker_id());
drop policy if exists participant_event_read on event;
create policy participant_event_read on event for select to authenticated
  using (id = participant_event_id());
drop policy if exists participant_category_read on event_category;
create policy participant_category_read on event_category for select to authenticated
  using (event_id = participant_event_id());
drop policy if exists participant_route_read on route;
create policy participant_route_read on route for select to authenticated
  using (exists (select 1 from event_category ec where ec.id = event_category_id and ec.event_id = participant_event_id()));
drop policy if exists participant_checkpoint_read on checkpoint;
create policy participant_checkpoint_read on checkpoint for select to authenticated
  using (exists (select 1 from route r join event_category ec on ec.id = r.event_category_id
                where r.id = route_id and ec.event_id = participant_event_id()));
drop policy if exists participant_location_self_read on location_update;
create policy participant_location_self_read on location_update for select to authenticated
  using (tracker_id = participant_tracker_id());
drop policy if exists participant_metrics_self_read on participant_metrics;
create policy participant_metrics_self_read on participant_metrics for select to authenticated
  using (tracker_id = participant_tracker_id());
drop policy if exists participant_checkpoint_progress_self_read on checkpoint_progress;
create policy participant_checkpoint_progress_self_read on checkpoint_progress for select to authenticated
  using (tracker_id = participant_tracker_id());
