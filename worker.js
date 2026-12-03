// Cloudflare Worker in front of the game's static files, for /video/* only (see
// wrangler.jsonc "run_worker_first"). Static assets ignore "Range" requests, but
// Safari on iPhone and iPad only plays a <video> when the server answers byte
// ranges with "206 Partial Content". The clips are small, so we slice them here.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(new Request(request.url, { method: 'GET' }));
    const range = request.headers.get('Range');
    const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');
    if (!res.ok || !m || (!m[1] && !m[2])) {
      return new Response(request.method === 'HEAD' ? null : res.body, { status: res.status, headers });
    }
    const body = await res.arrayBuffer();
    const size = body.byteLength;
    let start, end;
    if (m[1]) { start = +m[1]; end = m[2] ? Math.min(+m[2], size - 1) : size - 1; }
    else { start = Math.max(0, size - +m[2]); end = size - 1; } // "bytes=-N": the last N bytes
    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : body.slice(start, end + 1), { status: 206, headers });
  },
};
