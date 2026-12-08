// Cloudflare Worker in front of the game's static files (see wrangler.jsonc
// "run_worker_first"). Two jobs:
//  - /video/*: static assets ignore "Range" requests, but Safari on iPhone and
//    iPad only plays a <video> when the server answers byte ranges with
//    "206 Partial Content". The clips are small, so we slice them here.
//  - /api/rate: Reef Rating (www/rating.js). Phones can't be trusted to change
//    their own rating, so after an online fight they ask us, and we read the
//    fight from the database ourselves, work out the new ratings and save them.
//    Needs the database secret: `npx wrangler secret put FIREBASE_SECRET`
//    (Firebase console → Project settings → Service accounts → Database secrets).
import './www/rating.js';

const DB = 'https://jelly-drift-default-rtdb.asia-southeast1.firebasedatabase.app';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

function db(env) {
  const url = (p) => DB + '/' + p + '.json?auth=' + encodeURIComponent(env.FIREBASE_SECRET);
  return {
    get: (p) => fetch(url(p)).then((r) => r.json()),
    // read with its ETag, so a write can be made only if nobody wrote in between
    getTagged: async (p) => { const r = await fetch(url(p), { headers: { 'X-Firebase-ETag': 'true' } }); return { v: await r.json(), tag: r.headers.get('ETag') }; },
    putIf: (p, v, tag) => fetch(url(p), { method: 'PUT', body: JSON.stringify(v), headers: { 'if-match': tag } }).then((r) => r.ok),
    patch: (p, v) => fetch(url(p), { method: 'PATCH', body: JSON.stringify(v) }).then((r) => r.ok),
    // is anything there? (shallow: only the top-level keys come back, not the whole save)
    has: (p) => fetch(url(p) + '&shallow=true').then((r) => r.json()).then((v) => v != null),
    // the keys under a path, without what is in them
    keys: (p) => fetch(url(p) + '&shallow=true').then((r) => r.json()).then((v) => Object.keys(v || {})),
    // up to n children ordered by ts, none newer than `before`
    oldest: (p, before, n) => fetch(url(p) + '&orderBy=%22ts%22&endAt=' + before + '&limitToFirst=' + n).then((r) => r.json()),
  };
}

async function rateFight(request, env) {
  if (!env.FIREBASE_SECRET) return json({ error: 'rating is not set up' }, 503);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad request' }, 400); }
  const room = String(body.room || ''), at = String(body.at || '');
  if (!/^[A-Za-z0-9_-]{2,40}$/.test(room) || !/^\d{10,15}$/.test(at)) return json({ error: 'bad request' }, 400);
  const R = globalThis.JellyRating, d = db(env), key = room + '_' + at;
  const done = await d.get('rated/' + key);
  if (done) return json(done);
  const [fight, states] = await Promise.all([d.get('rooms/' + room + '/fights/' + at), d.get('rooms/' + room + '/s/' + at)]);
  const now = Date.now();
  const st = R.standings(fight && Object.assign({ at: +at }, fight), states || {}, now);
  if (!st) return json({ pending: true }, 202);
  if (st.skip) { await d.patch('', { ['rated/' + key]: { at: +at, skip: st.skip, ts: now } }); return json({ skip: st.skip }); }
  // Only accounts signed in with Google, Apple or Facebook are rated: they are the ones with an
  // account save. Free guest ids can't be used as made-up rivals to pump a rating up.
  const signed = await Promise.all(st.players.map((p) => d.has('users/' + p.acc + '/save')));
  st.players = st.players.filter((p, i) => signed[i]);
  if (new Set(st.players.map((p) => p.acc)).size < 2) {
    const skip = 'sign in to get a Reef Rating';
    await d.patch('', { ['rated/' + key]: { at: +at, skip, ts: now } });
    return json({ skip });
  }
  // two accounts rate at most PAIR_PER_DAY fights together a day
  const day = new Date(now).toISOString().slice(0, 10), accs = st.players.map((p) => p.acc).sort();
  const pairs = [];
  for (let i = 0; i < accs.length; i++) for (let j = i + 1; j < accs.length; j++) pairs.push(accs[i] + '_' + accs[j]);
  const counts = await Promise.all(pairs.map((k) => d.get('pairs/' + day + '/' + k)));
  if (counts.some((c) => (c || 0) >= R.PAIR_PER_DAY)) {
    await d.patch('', { ['rated/' + key]: { at: +at, skip: 'played each other enough today', ts: now } });
    return json({ skip: 'played each other enough today' });
  }
  // claim the fight first, so two phones asking at once can't rate it twice
  const claim = await d.getTagged('rated/' + key);
  if (claim.v) return json(claim.v);
  if (!(await d.putIf('rated/' + key, { at: +at, busy: true, ts: now }, claim.tag))) return json({ pending: true }, 202);
  const recs = {};
  await Promise.all(st.players.map(async (p) => { recs[p.acc] = (await d.get('ratings/' + p.acc)) || {}; }));
  const changes = R.rate(st.players, recs);
  const out = { at: +at, ts: now, changes: {} }, upd = {};
  for (const p of st.players) {
    const c = changes[p.acc], e = fight.roster.find((x) => x.id === p.id) || {};
    out.changes[p.id] = { from: c.from, to: c.to, n: c.n, place: p.place };
    upd['ratings/' + p.acc] = { r: c.to, n: c.n, ts: now, name: String(e.name || '').slice(0, 24), pet: e.pet || null };
  }
  pairs.forEach((k, i) => { upd['pairs/' + day + '/' + k] = (counts[i] || 0) + 1; });
  upd['rated/' + key] = out;
  await d.patch('', upd);
  return json(out);
}

// Every hour (wrangler.jsonc "triggers"): tidy what players can't. Rooms left over from old
// fights (players can't list rooms any more, so they can't sweep them), and the daily pair
// counts from before yesterday.
async function tidy(env) {
  if (!env.FIREBASE_SECRET) return;
  const d = db(env), now = Date.now(), upd = {};
  const old = (await d.oldest('rooms', now - 3600000, 200)) || {};
  for (const id of Object.keys(old)) upd['rooms/' + id] = null;
  const keep = new Date(now - 2 * 86400000).toISOString().slice(0, 10);
  for (const day of await d.keys('pairs')) if (day < keep) upd['pairs/' + day] = null;
  if (Object.keys(upd).length) await d.patch('', upd);
}

export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(tidy(env)); },
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/rate') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
      try { return await rateFight(request, env); } catch (e) { return json({ error: 'failed' }, 500); }
    }
    return video(request, env);
  },
};

async function video(request, env) {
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
}
