-- ============================================================================
-- Seed: Event "Jakarta Urban Cycling Challenge" — demo vertical slice
-- Idempoten (ON CONFLICT). Jalankan: via MCP execute_sql atau psql.
-- Rute demo: garis lurus dekat Antasari Place (start → finish ~2.5 km).
-- ============================================================================

insert into event (id, name, location_name, starts_at, ends_at, status, dns_tolerance_minutes)
values ('11111111-1111-1111-1111-111111111111',
        'Jakarta Urban Cycling Challenge', 'Antasari Place',
        now() - interval '5 min', now() + interval '1 day', 'active', 30)
on conflict (id) do update set status = excluded.status, starts_at = excluded.starts_at;

insert into event_category (id, event_id, name, start_at)
values ('22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111', 'UCC Demo 5K', now() - interval '5 min')
on conflict (id) do update set start_at = excluded.start_at;

insert into route (id, event_category_id, name, geom, total_distance_m)
values ('33333333-3333-3333-3333-333333333333',
        '22222222-2222-2222-2222-222222222222', 'Demo Loop',
        ST_GeogFromText('SRID=4326;LINESTRING(106.8100 -6.2600, 106.8300 -6.2500)'), 2500)
on conflict (id) do nothing;

-- 3 tracker peserta + device fisik + assignment aktif + baris metrics
do $$
declare
  ev  uuid := '11111111-1111-1111-1111-111111111111';
  cat uuid := '22222222-2222-2222-2222-222222222222';
  i   int;
  tid uuid;
  did uuid;
begin
  for i in 1..3 loop
    tid := ('aaaaaaaa-0000-0000-0000-00000000000' || i)::uuid;
    did := ('bbbbbbbb-0000-0000-0000-00000000000' || i)::uuid;

    insert into tracker (id, event_id, event_category_id, role, bib, display_name)
    values (tid, ev, cat, 'participant', (100 + i)::text, 'Rider ' || (100 + i))
    on conflict (id) do nothing;

    insert into tracking_device (id, imei, protocol, label)
    values (did, 'DEMO-' || (100 + i), 'http_json', 'Demo device ' || (100 + i))
    on conflict (imei) do nothing;

    insert into operational_assignment (tracker_id, device_id, state)
    values (tid, did, 'active')
    on conflict do nothing;

    insert into participant_metrics (tracker_id) values (tid)
    on conflict (tracker_id) do nothing;
  end loop;
end $$;
