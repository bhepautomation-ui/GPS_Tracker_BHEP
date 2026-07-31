-- GPS Tracker Event App — Idempotent Telemetry Ingestion (M0 / ING-01)
-- A vendor message id/sequence is unique only within its physical device.

alter table location_update
  add column source_message_id text;

alter table location_update
  add constraint location_update_device_message_unique
  unique (device_id, source_message_id);

create table ingestion_rejection (
  id bigint generated always as identity primary key,
  device_identifier text,
  reason_code text not null,
  payload_excerpt text,
  received_at timestamptz not null default now()
);

alter table ingestion_rejection enable row level security;
create policy ingestion_rejection_staff_read on ingestion_rejection
  for select to authenticated using (is_staff());

create index ingestion_rejection_received_idx
  on ingestion_rejection (received_at desc);
