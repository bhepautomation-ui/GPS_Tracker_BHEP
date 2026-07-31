import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Content-Type": "application/json",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

async function fingerprint(req: Request, bib: string): Promise<string> {
  const source = `${req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"}|${bib.toLowerCase()}`;
  const bytes = new TextEncoder().encode(source);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "service_unavailable" }, 503);

  let payload: { bib?: unknown; pin?: unknown };
  try { payload = await req.json(); } catch { return json({ error: "invalid_request" }, 400); }
  const bib = typeof payload.bib === "string" ? payload.bib.trim() : "";
  const pin = typeof payload.pin === "string" ? payload.pin : "";
  if (!bib || !pin || bib.length > 80 || pin.length > 128) return json({ error: "invalid_credentials" }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: verified, error: verifyError } = await admin.rpc("verify_participant_pin", {
    p_bib: bib, p_pin: pin, p_fingerprint: await fingerprint(req, bib),
  });
  if (verifyError?.code === "P0001") return json({ error: "too_many_attempts" }, 429);
  if (verifyError || !verified?.[0]?.tracker_id) return json({ error: "invalid_credentials" }, 401);

  const trackerId = verified[0].tracker_id as string;
  const email = `participant-${trackerId}@participant.invalid`;
  let authUserId = verified[0].auth_user_id as string | null;
  if (!authUserId) {
    const generatedPassword = `Participant-${crypto.randomUUID()}!`;
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email, password: generatedPassword, email_confirm: true,
      app_metadata: { participant: true, tracker_id: trackerId },
    });
    if (created.user) authUserId = created.user.id;
    // A retry after user creation can find the same user through generateLink below.
    if (createError && !/already|registered|exists/i.test(String(createError.message))) return json({ error: "service_unavailable" }, 503);
  }

  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (linkError || !link?.properties?.hashed_token) return json({ error: "service_unavailable" }, 503);
  authUserId ??= link.user?.id ?? null;
  if (authUserId) {
    const { error: bindError } = await admin.from("participant_auth").update({ auth_user_id: authUserId }).eq("tracker_id", trackerId);
    if (bindError) return json({ error: "service_unavailable" }, 503);
  }
  const { data: otp, error: otpError } = await admin.auth.verifyOtp({
    token_hash: link.properties.hashed_token, type: "magiclink",
  });
  if (otpError || !otp.session) return json({ error: "service_unavailable" }, 503);
  return json({
    access_token: otp.session.access_token,
    refresh_token: otp.session.refresh_token,
    expires_at: otp.session.expires_at,
    token_type: otp.session.token_type,
  });
});
