-- RES-01: authorized export payload only after a category is made Official.
create or replace function get_official_category_results(p_category_id uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_catalog as $$
declare v_category event_category; v_result jsonb;
begin
  select * into v_category from event_category where id = p_category_id;
  if not found then raise exception 'category not found' using errcode = 'P0002'; end if;
  if not is_staff() or not can_access_event(v_category.event_id) then raise exception 'not authorized' using errcode = '42501'; end if;
  if v_category.finalized_state <> 'official' then raise exception 'official publication required' using errcode = '22023'; end if;
  select jsonb_build_object(
    'category_id', v_category.id,
    'category_name', v_category.name,
    'state', v_category.finalized_state,
    'revision', v_category.revision,
    'finalized_at', v_category.finalized_at,
    'approved_by', au.full_name,
    'results', coalesce((
      select jsonb_agg(jsonb_build_object(
        'rank', pm.rank_in_category, 'bib', t.bib, 'display_name', t.display_name,
        'status', pm.result_status, 'final_time_seconds', pm.final_time_seconds,
        'time_penalty_seconds', pm.time_penalty_seconds
      ) order by pm.rank_in_category nulls last, pm.final_time_seconds nulls last, t.bib nulls last)
      from tracker t join participant_metrics pm on pm.tracker_id = t.id
      where t.event_category_id = v_category.id
    ), '[]'::jsonb)
  ) into v_result
  from app_user au where au.id = v_category.finalized_by;
  return coalesce(v_result, jsonb_build_object(
    'category_id', v_category.id, 'category_name', v_category.name, 'state', v_category.finalized_state,
    'revision', v_category.revision, 'finalized_at', v_category.finalized_at, 'approved_by', null, 'results', '[]'::jsonb
  ));
end;
$$;
revoke all on function get_official_category_results(uuid) from public, anon;
grant execute on function get_official_category_results(uuid) to authenticated;
