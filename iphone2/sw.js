/* Serves the unlocked pages, which are kept on this phone only, under app/. */
const HOLD = 'gehrai-phone2';
const at = p => new URL(p, self.registration.scope).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.href.startsWith(at('app/'))) e.respondWith(give(u, e.request));
});
async function give(u, req) {
  const c = await caches.open(HOLD), name = u.pathname.slice(new URL(at('app/')).pathname.length) || 'index.html';
  const back = () => Response.redirect(at('./'), 302);
  if (name === 'version.json') {
    let more = false;
    try {
      const have = await (await c.match(at('have'))).json(), r = await fetch(at('../phone2/version.json?t=' + Date.now()), { cache: 'no-store' });
      more = r.ok && (await r.json()).v > have.v;
      if (more) await c.put(at('pending'), new Response('1'));
    } catch (x) {}
    return new Response(JSON.stringify({ v: more ? 1e9 : 0 }), { headers: { 'content-type': 'application/json' } });
  }
  if (req.mode === 'navigate' && name === 'index.html' && await c.match(at('pending'))) return back();
  const f = await c.match(at('app/' + name));
  return f || (req.mode === 'navigate' ? back() : new Response('', { status: 404 }));
}
