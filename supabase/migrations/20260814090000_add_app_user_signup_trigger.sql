-- Auto-provision an app_user row when a new Supabase Auth user signs up.
-- No INSERT policy exists on app_user (only self-read + super_admin-all), so a
-- client-side self-insert after signUp() would be blocked by RLS. This trigger
-- runs SECURITY DEFINER to bypass that, matching the standard Supabase pattern.
-- role keeps the table's existing default ('operator').

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into app_user (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
