import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { canQueryMusicBrainz, musicBrainzUrl } from './search.ts';

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});
const bodySchema = z.object({ title: z.string().trim().min(1).max(250) }).strict();

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return respond({ error: 'Método no permitido' }, 405);
  try {
    const auth = req.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return respond({ error: 'Inicia sesión para buscar datos' }, 401);
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await client.auth.getUser(auth.slice(7));
    if (userError || !user) return respond({ error: 'Sesión no válida' }, 401);
    const { data: admin, error: roleError } = await client.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!canQueryMusicBrainz(admin, Boolean(roleError))) return respond({ error: 'Solo administradores pueden buscar datos' }, 403);
    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return respond({ error: 'Revisa el título de la canción', details: parsed.error.flatten().fieldErrors }, 400);
    const response = await fetch(musicBrainzUrl(parsed.data.title), {
      headers: { Accept: 'application/json', 'User-Agent': 'ARCANA-ADN/1.0 (https://adn.arcanacore.org)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error(`MusicBrainz [${response.status}]: ${details}`);
      return respond({ error: 'MusicBrainz no está disponible', status: response.status, details }, response.status);
    }
    return respond(await response.json());
  } catch (error) {
    console.error('musicbrainz-search:', error instanceof Error ? error.message : 'unknown');
    return respond({ error: 'No se pudo consultar MusicBrainz. Intenta de nuevo.' }, 502);
  }
});
