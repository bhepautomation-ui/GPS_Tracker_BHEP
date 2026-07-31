-- OPS-01: atomic validated participant batch import (CSV parsing stays in the client/import tool).
create or replace function import_event_participants(p_event_id uuid, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_count integer;
begin
  if not is_staff() or not can_access_event(p_event_id) then raise exception 'not authorized' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) not between 1 and 1000 then
    raise exception 'rows must contain 1-1000 participants' using errcode = '22023';
  end if;
  with rows as (
    select trim(bib) bib, trim(display_name) display_name, category_id, nullif(trim(phone), '') phone
    from jsonb_to_recordset(p_rows) as x(bib text, display_name text, category_id uuid, phone text)
  )
  select count(*) into v_count from rows
  where bib = '' or display_name = '' or category_id is null
     or category_id not in (select id from event_category where event_id = p_event_id)
     or bib in (select bib from rows group by bib having count(*) > 1);
  if v_count > 0 then raise exception 'invalid participant rows' using errcode = '22023'; end if;
  with rows as (
    select trim(bib) bib, trim(display_name) display_name, category_id, nullif(trim(phone), '') phone
    from jsonb_to_recordset(p_rows) as x(bib text, display_name text, category_id uuid, phone text)
  )
  insert into tracker (event_id, event_category_id, role, bib, display_name, phone)
  select p_event_id, category_id, 'participant'::tracker_role, bib, display_name, phone from rows
  on conflict (event_id, bib) do update set event_category_id = excluded.event_category_id,
    display_name = excluded.display_name, phone = excluded.phone
  where tracker.role = 'participant';
  get diagnostics v_count = row_count;
  return jsonb_build_object('accepted', v_count);
end;
$$;
revoke all on function import_event_participants(uuid, jsonb) from public, anon;
grant execute on function import_event_participants(uuid, jsonb) to authenticated;
