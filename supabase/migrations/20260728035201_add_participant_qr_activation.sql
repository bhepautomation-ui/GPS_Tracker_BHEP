-- QR activation token is one-time. Token generation/provisioning remains staff-scoped.
create or replace function activate_participant_access(p_activation_token text, p_pin text)
returns uuid language plpgsql security definer set search_path = public, extensions, pg_catalog as $$
declare v_tracker_id uuid;
begin
  if length(coalesce(p_activation_token, '')) < 24 or length(coalesce(p_pin, '')) not between 6 and 128 then
    raise exception 'invalid activation' using errcode = '22023';
  end if;
  update participant_auth
    set pin_hash = crypt(p_pin, gen_salt('bf', 10)), activated_at = now(), activation_token = null, auth_user_id = null
    where activation_token = p_activation_token and activated_at is null
    returning tracker_id into v_tracker_id;
  if v_tracker_id is null then raise exception 'invalid activation' using errcode = 'P0002'; end if;
  return v_tracker_id;
end;
$$;
revoke all on function activate_participant_access(text, text) from public, anon, authenticated;
grant execute on function activate_participant_access(text, text) to service_role;
