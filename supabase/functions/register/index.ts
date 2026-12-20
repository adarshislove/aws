import { createClient } from 'npm:@supabase/supabase-js@2';
import { alias, cleanName, digest, publishableKey, validPassword } from './identity.js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const reply = (status: number, result: string) => Response.json({ result }, { status, headers });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405, 'method');
  if (req.headers.get('apikey') !== publishableKey) return reply(401, 'key');
  if (!req.headers.get('content-type')?.startsWith('application/json') ||
      Number(req.headers.get('content-length')) > 2048) return reply(400, 'invalid');

  try {
    const body = await req.json().catch(() => null);
    const name = cleanName(body?.name);
    if (!name || !validPassword(body.password) ||
        Object.keys(body).some(k => !['name', 'password'].includes(k))) return reply(400, 'invalid');

    const secret = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default ||
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const backend = createClient(Deno.env.get('SUPABASE_URL')!, secret, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
    });
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    const { data: allowed, error: limitError } = await backend.rpc('classroom_allow_signup', {
      address_digest: await digest(secret + ':' + ip)
    });
    if (limitError) return reply(503, 'unavailable');
    if (!allowed) return reply(429, 'limited');

    const { error } = await backend.auth.admin.createUser({
      email: await alias(name), email_confirm: true, password: body.password,
      app_metadata: { stratus_name: name }
    });
    if (!error) return reply(201, 'created');
    if (error.code === 'email_exists' || error.status === 422) return reply(409, 'unavailable_name');
    if (error.status === 429) return reply(429, 'limited');
    return reply(503, 'unavailable');
  } catch {
    return reply(503, 'unavailable');
  }
});
