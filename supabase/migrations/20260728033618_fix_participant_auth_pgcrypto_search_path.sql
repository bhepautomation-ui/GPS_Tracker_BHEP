-- pgcrypto is hosted in the locked extensions schema on this Supabase project.
alter function provision_participant_access(uuid, text, text)
  set search_path = public, extensions, pg_catalog;
alter function verify_participant_pin(text, text, text)
  set search_path = public, extensions, pg_catalog;
