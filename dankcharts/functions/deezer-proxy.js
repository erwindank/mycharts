export async function onRequest(context) {
  const url = new URL(context.request.url);
  const deezerPath = url.searchParams.get('url');

  if (!deezerPath || deezerPath.includes('://') || deezerPath.startsWith('/')) {
    return new Response('Bad request', { status: 400 });
  }

  const deezerUrl = 'https://api.deezer.com/' + deezerPath;
  // How long an answer may be kept. Song preview links inside an answer stop
  // working 15 minutes after Deezer hands them out (…mp3?hdnea=exp=…), so an
  // answer that carries any is kept only 5 minutes (2026-12-08: an hour-old
  // search gave a slideshow only dead links and the song never played).
  // Everything else (pictures, ids) keeps the hour.
  let maxAge = 3600;
  const reply = (body, status, contentType, cacheable) => new Response(body, {
    status,
    headers: {
      'Content-Type': contentType || 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': cacheable ? 'public, max-age=' + maxAge : 'no-store',
    },
  });

  // Good answers are kept at the edge for an hour, in Cloudflare's cache by
  // hand rather than with fetch's cf.cacheEverything: that cached *every*
  // answer, and Deezer reports "quota exceeded" (code 4) and "service busy"
  // (code 700) inside a normal 200. One busy moment then made every lookup
  // that hit it come back empty for the hour — the app read it as "Deezer has
  // no picture". Now an error answer is passed through and never stored.
  const cache = caches.default;
  const cacheKey = new Request(deezerUrl);
  const hit = await cache.match(cacheKey);
  if (hit) {
    const buf = await hit.arrayBuffer();
    // stored before the 5-minute rule: never hand out dead preview links
    const ex = /hdnea=exp=(\d+)/.exec(new TextDecoder().decode(buf));
    if (!ex || +ex[1] * 1000 > Date.now() + 120000) {
      if (ex) maxAge = 300;
      return reply(buf, 200, hit.headers.get('Content-Type'), true);
    }
  }

  const response = await fetch(deezerUrl);
  const body = await response.arrayBuffer();
  const contentType = response.headers.get('Content-Type');
  const head = new TextDecoder().decode(body.slice(0, 64));
  const ok = response.ok && !/^\s*\{\s*"error"/.test(head);

  if (ok) {
    if (new TextDecoder().decode(body).includes('hdnea=exp=')) maxAge = 300;
    context.waitUntil(cache.put(cacheKey, new Response(body.slice(0), {
      headers: { 'Content-Type': contentType || 'application/json', 'Cache-Control': 'public, max-age=' + maxAge },
    })));
  }
  return reply(body, response.status, contentType, ok);
}
