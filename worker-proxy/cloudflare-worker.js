/**
 * Optional Cloudflare Worker CORS Proxy for KurumiNote Web.
 * Allows 1-click DB downloads for JP (redive.estertion.win / wthee.xyz) and CN.
 *
 * Security: Strictly allowlists known Priconne DB hosts only.
 * Deploy: Paste into Cloudflare Workers dashboard and copy your *.workers.dev URL
 * into Settings -> CORS Proxy URL inside KurumiNote Web.
 *
 * Usage:
 *   https://<your-worker>.workers.dev/?url=https%3A%2F%2Fredive.estertion.win%2Fdb%2Fredive_jp.db.br
 */

const ALLOWED_HOSTS = new Set([
  'redive.estertion.win',
  'wthee.xyz',
  'roboninon.win',
]);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Type',
};

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const reqUrl = new URL(request.url);
    const targetParam = reqUrl.searchParams.get('url');
    if (!targetParam) {
      return new Response('Missing ?url= parameter', { status: 400, headers: CORS_HEADERS });
    }

    let target;
    try {
      target = new URL(targetParam);
    } catch {
      return new Response('Invalid target URL', { status: 400, headers: CORS_HEADERS });
    }

    if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
      return new Response('Host not allowed', { status: 403, headers: CORS_HEADERS });
    }

    const init = {
      method: request.method,
      headers: {
        'User-Agent': 'KurumiNoteWeb-Proxy/1.0',
      },
    };

    if (request.method === 'POST') {
      init.body = await request.text();
      init.headers['Content-Type'] = request.headers.get('Content-Type') || 'application/json';
    }

    const upstream = await fetch(target.toString(), init);
    const headers = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(CORS_HEADERS)) {
      headers.set(k, v);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  },
};
