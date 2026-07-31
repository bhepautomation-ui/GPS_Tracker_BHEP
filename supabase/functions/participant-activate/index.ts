import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type", "Content-Type": "application/json" };
const response = (body: Record<string, unknown>, status = 200) => new Response(JSON.stringify(body), { status, headers });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return response({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return response({ error: "service_unavailable" }, 503);
  let payload: { activation_token?: unknown; pin?: unknown };
  try { payload = await req.json(); } catch { return response({ error: "invalid_activation" }, 400); }
  const activationToken = typeof payload.activation_token === "string" ? payload.activation_token : "";
  const pin = typeof payload.pin === "string" ? payload.pin : "";
  if (activationToken.length < 24 || pin.length < 6 || pin.length > 128) return response({ error: "invalid_activation" }, 401);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.rpc("activate_participant_access", { p_activation_token: activationToken, p_pin: pin });
  if (error) return response({ error: "invalid_activation" }, 401);
  return response({ activated: true });
});
