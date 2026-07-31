-- GPS Tracker Event App — Data Integrity Hardening (M0 / DATA-01)
-- Protects the ingestion boundary and device-to-tracker assignment invariant.

alter table location_update
  add constraint location_update_latitude_range
    check (latitude >= -90 and latitude <= 90),
  add constraint location_update_longitude_range
    check (longitude >= -180 and longitude <= 180),
  add constraint location_update_battery_range
    check (battery_level is null or battery_level between 0 and 100),
  add constraint location_update_speed_nonnegative
    check (speed_kmh is null or speed_kmh >= 0),
  add constraint location_update_heading_range
    check (heading is null or heading >= 0 and heading < 360);

-- One device and one tracker may each have only one current assignment.
create unique index operational_assignment_one_active_device_idx
  on operational_assignment (device_id) where state = 'active';
create unique index operational_assignment_one_active_tracker_idx
  on operational_assignment (tracker_id) where state = 'active';

create index tracker_event_status_idx
  on tracker (event_id, telemetry_status, last_seen_at desc);
create index participant_metrics_result_idx
  on participant_metrics (result_status, updated_at desc);
