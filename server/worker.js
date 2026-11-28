/* Cloudflare Worker: /hook relay + /upload + /cmd. Put static on Pages, route /api/* here. */
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const j = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (u.pathname === '/hook' && req.method === 'POST') {
      if (!env.WEBHOOK) return j({ ok: false, e: 'no webhook' }, 500);
      const r = await fetch(env.WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': req.headers.get('content-type') || 'application/json' },
        body: req.body
      });
      return j({ ok: r.ok }, r.ok ? 200 : 502);
    }

    if (u.pathname === '/upload' && req.method === 'POST') {
      const ct = req.headers.get('content-type') || '';
      if (env.WEBHOOK) {
        await fetch(env.WEBHOOK, { method: 'POST', headers: { 'Content-Type': ct }, body: req.body });
      }
      return j({ ok: true });
    }

    if (u.pathname === '/cmd') {
      if (req.method === 'POST') {
        const d = await req.json().catch(() => ({}));
        if (d.cmd && env.WEBHOOK) {
          await fetch(env.WEBHOOK, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: '`cmd queued` ' + d.cmd })
          });
        }
        return j({ ok: true });
      }
      return j([]);
    }

    return j({ ok: true, hint: 'static is on Pages' });
  }
};