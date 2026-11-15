import { createClient } from 'npm:@supabase/supabase-js@2.119.0';

const origins = new Set([
  'https://atom-store-pi.vercel.app',
  'https://atom-store-contactvelorasolution-3816.vercel.app',
  'http://localhost:5173',
]);
Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') || '';
  const headers = {
    'Access-Control-Allow-Origin': origins.has(origin) ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin',
    'Cache-Control': 'no-store',
  };
  if (!origins.has(origin)) return new Response('Origin forbidden', { status: 403, headers });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'GET') return new Response('Method not allowed', { status: 405, headers });
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return new Response('Authentication required', { status: 401, headers });
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: user, error } = await client.auth.getUser(token);
  if (error || !user.user) return new Response('Invalid session', { status: 401, headers });
  const { error: denied } = await client.rpc('atom_revision');
  if (denied) return new Response('Account not authorized', { status: 403, headers });
  await client.realtime.setAuth(token);
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      let closed = false;
      let heartbeat: ReturnType<typeof setInterval> | undefined;
      let lifetime: ReturnType<typeof setTimeout> | undefined;
      const send = (event: string, data: unknown) => {
        if (!closed) {
          try { controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); }
          catch { cleanup(); }
        }
      };
      const channel = client.channel('atom:store:events', { config: { private: true } });
      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        clearTimeout(lifetime);
        req.signal.removeEventListener('abort', cleanup);
        void client.removeChannel(channel);
        try { controller.close(); } catch { /* Already cancelled. */ }
      };
      req.signal.addEventListener('abort', cleanup, { once: true });
      const revision = async (event: string) => {
        const { data, error } = await client.rpc('atom_revision');
        if (closed) return;
        if (error) { send('denied', {}); cleanup(); return; }
        send(event, { revision: data, day: new Date(Date.now() + 3 * 3600000).toISOString().slice(0,10) });
      };
      channel.on('broadcast', { event: 'change' }, () => { void revision('change'); })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') void revision('ready');
          else if (['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)) cleanup();
        });
      // Keep intermediaries alive without querying or reloading business data.
      heartbeat = setInterval(() => {
        if (!closed) {
          try { controller.enqueue(encoder.encode(': heartbeat\n\n')); } catch { cleanup(); }
        }
      }, 20000);
      // Free-plan workers last 150s; reconnect before the platform terminates them.
      lifetime = setTimeout(cleanup, 110000);
      if (req.signal.aborted) cleanup();
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: {
    ...headers, 'Content-Type': 'text/event-stream; charset=utf-8',
    'X-Accel-Buffering': 'no', 'Connection': 'keep-alive',
  } });
});
