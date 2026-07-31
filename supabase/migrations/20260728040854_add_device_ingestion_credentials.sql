-- Device credentials are kept separate from tracking_device so staff cannot read
-- a reusable bearer secret (or its hash) through the normal device Data API.
create table device_ingestion_credential (
  device_id uuid primary key references tracking_device(id) on delete cascade,
  secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$'),
  rotated_at timestamptz not null default now(),
  rotated_by uuid references app_user(id) on delete set null
);

alter table device_ingestion_credential enable row level security;

-- Provisioning is deliberately an authenticated staff operation. A non-super
-- admin may rotate only a device that is currently assigned inside an event
-- they can operate. The gateway uses service_role and reads only secret_hash.
create or replace function provision_device_ingestion_secret(
  p_device_id uuid,
  p_secret text
)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_catalog
as $$
begin
  if length(coalesce(p_secret, '')) < 32 or length(p_secret) > 256 then
    raise exception 'device secret must be 32-256 characters' using errcode = '22023';
  end if;
  if not is_staff() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if not exists (select 1 from tracking_device where id = p_device_id) then
    raise exception 'device not found' using errcode = 'P0002';
  end if;
  if current_app_role() <> 'super_admin' and not exists (
    select 1
    from operational_assignment oa
    where oa.device_id = p_device_id
      and oa.state = 'active'
      and can_access_tracker(oa.tracker_id)
  ) then
    raise exception 'not authorized for device credential' using errcode = '42501';
  end if;

  insert into device_ingestion_credential (device_id, secret_hash, rotated_at, rotated_by)
  values (p_device_id, encode(extensions.digest(p_secret, 'sha256'), 'hex'), now(), auth.uid())
  on conflict (device_id) do update
    set secret_hash = excluded.secret_hash,
        rotated_at = excluded.rotated_at,
        rotated_by = excluded.rotated_by;
end;
$$;

revoke all on table device_ingestion_credential from anon, authenticated;
revoke all on function provision_device_ingestion_secret(uuid, text) from public, anon;
grant execute on function provision_device_ingestion_secret(uuid, text) to authenticated;
