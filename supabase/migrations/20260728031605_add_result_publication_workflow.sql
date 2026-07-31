-- RES-01: publish/reopen category results with privileged official finalization.
create or replace function set_category_result_state(p_category_id uuid, p_state finalization_state)
returns event_category language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_category event_category;
begin
  select * into v_category from event_category where id = p_category_id for update;
  if not found then raise exception 'category not found' using errcode = 'P0002'; end if;
  if not can_access_event(v_category.event_id) then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_state = 'official' and current_app_role() <> 'super_admin' then
    raise exception 'only super admin may publish official results' using errcode = '42501';
  end if;
  update event_category set finalized_state = p_state,
    finalized_at = case when p_state = 'official' then now() else null end,
    finalized_by = case when p_state = 'official' then auth.uid() else null end,
    revision = case when p_state = 'provisional' and v_category.finalized_state = 'official' then revision + 1 else revision end
  where id = p_category_id returning * into v_category;
  return v_category;
end;
$$;
revoke execute on function set_category_result_state(uuid, finalization_state) from anon;
grant execute on function set_category_result_state(uuid, finalization_state) to authenticated;
