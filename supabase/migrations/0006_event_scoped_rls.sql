-- GPS Tracker Event App — Event-scoped staff authorization (AUTH-01)
-- Replaces the vertical-slice "all staff can access all events" policy.

create table event_staff_assignment (
  event_id uuid not null references event(id) on delete cascade,
  user_id uuid not null references app_user(id) on delete cascade,
  assignment_role text not null check (assignment_role in ('admin_event', 'operator', 'field_staff')),
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
alter table event_staff_assignment enable row level security;

create or replace function can_access_event(p_event_id uuid)
returns boolean language sql stable security definer
set search_path = public, pg_catalog as $$
  select current_app_role() = 'super_admin'
      or exists (
        select 1 from event_staff_assignment esa
        where esa.event_id = p_event_id and esa.user_id = auth.uid()
      )
$$;

create or replace function tracker_event_id(p_tracker_id uuid)
returns uuid language sql stable security definer
set search_path = public, pg_catalog as $$
  select event_id from tracker where id = p_tracker_id
$$;

create or replace function route_event_id(p_route_id uuid)
returns uuid language sql stable security definer
set search_path = public, pg_catalog as $$
  select ec.event_id from route r join event_category ec on ec.id = r.event_category_id
  where r.id = p_route_id
$$;

create or replace function can_access_tracker(p_tracker_id uuid)
returns boolean language sql stable security definer
set search_path = public, pg_catalog as $$
  select can_access_event(tracker_event_id(p_tracker_id))
$$;

create or replace function can_access_route(p_route_id uuid)
returns boolean language sql stable security definer
set search_path = public, pg_catalog as $$
  select can_access_event(route_event_id(p_route_id))
$$;

-- Policy helpers are SECURITY DEFINER only for RLS evaluation, never public RPCs.
revoke execute on function can_access_event(uuid), tracker_event_id(uuid), route_event_id(uuid),
  can_access_tracker(uuid), can_access_route(uuid) from anon;

create policy event_staff_assignment_scoped on event_staff_assignment
  for select to authenticated using (can_access_event(event_id));
create policy event_staff_assignment_super_admin on event_staff_assignment
  for all to authenticated using (current_app_role() = 'super_admin')
  with check (current_app_role() = 'super_admin');

-- Remove vertical-slice staff access and anonymous telemetry reads.
do $$
declare t text;
begin
  foreach t in array array[
    'event','event_category','route','checkpoint','tracker','tracking_device',
    'operational_assignment','participant_auth','checkpoint_progress',
    'participant_metrics','result_override','operational_alert',
    'chat_thread','chat_message','location_update'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_staff_all', t);
  end loop;
  foreach t in array array['tracker','location_update','participant_metrics','operational_alert'] loop
    execute format('drop policy if exists %I on %I', t || '_demo_anon_read', t);
  end loop;
end $$;

-- Direct event scope.
create policy event_staff_scoped on event for all to authenticated
  using (can_access_event(id)) with check (can_access_event(id));
create policy event_super_admin_create on event for insert to authenticated
  with check (current_app_role() = 'super_admin');
create policy event_category_staff_scoped on event_category for all to authenticated
  using (can_access_event(event_id)) with check (can_access_event(event_id));
create policy tracker_staff_scoped on tracker for all to authenticated
  using (can_access_event(event_id)) with check (can_access_event(event_id));
create policy operational_alert_staff_scoped on operational_alert for all to authenticated
  using (can_access_event(event_id)) with check (can_access_event(event_id));
create policy chat_thread_staff_scoped on chat_thread for all to authenticated
  using (can_access_event(event_id)) with check (can_access_event(event_id));

-- Scope inherited through tracker or route.
create policy location_update_staff_scoped on location_update for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy participant_metrics_staff_scoped on participant_metrics for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy participant_auth_staff_scoped on participant_auth for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy result_override_staff_scoped on result_override for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy operational_assignment_staff_scoped on operational_assignment for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy route_staff_scoped on route for all to authenticated
  using (can_access_route(id))
  with check (exists (
    select 1 from event_category ec
    where ec.id = event_category_id and can_access_event(ec.event_id)
  ));
create policy checkpoint_staff_scoped on checkpoint for all to authenticated
  using (can_access_route(route_id)) with check (can_access_route(route_id));
create policy checkpoint_progress_staff_scoped on checkpoint_progress for all to authenticated
  using (can_access_tracker(tracker_id)) with check (can_access_tracker(tracker_id));
create policy chat_message_staff_scoped on chat_message for all to authenticated
  using (exists (select 1 from chat_thread ct where ct.id = thread_id and can_access_event(ct.event_id)))
  with check (exists (select 1 from chat_thread ct where ct.id = thread_id and can_access_event(ct.event_id)));

-- A device may be viewed/managed only when it belongs to a tracker in an accessible event.
create policy tracking_device_staff_scoped on tracking_device for select to authenticated
  using (exists (
    select 1 from operational_assignment oa
    where oa.device_id = id and can_access_tracker(oa.tracker_id)
  ));
create policy tracking_device_staff_update_scoped on tracking_device for update to authenticated
  using (exists (
    select 1 from operational_assignment oa
    where oa.device_id = id and can_access_tracker(oa.tracker_id)
  )) with check (is_staff());
create policy tracking_device_staff_insert on tracking_device for insert to authenticated
  with check (is_staff());
