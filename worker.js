// Cloudflare Worker in front of the game's static files (see wrangler.jsonc
// "run_worker_first"). Two jobs:
//  - /video/*: static assets ignore "Range" requests, but Safari on iPhone and
//    iPad only plays a <video> when the server answers byte ranges with
//    "206 Partial Content". The clips are small, so we slice them here.
//  - /api/forget: "Delete everything" for a signed-in player (see below).
//  - /api/rate: Reef Rating (www/rating.js). Phones can't be trusted to change
//    their own rating, so after an online fight they ask us, and we read the
//    fight from the database ourselves, work out the new ratings and save them.
//    Needs the database secret: `npx wrangler secret put FIREBASE_SECRET`
//    (Firebase console → Project settings → Service accounts → Database secrets).
import './www/rating.js';

const DB = 'https://jelly-drift-default-rtdb.asia-southeast1.firebasedatabase.app';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

function db(env) {
  const url = (p) => DB + '/' + p + '.json?auth=' + encodeURIComponent(env.FIREBASE_SECRET);
  return {
    url,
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
// fights (players can't list rooms any more, so they can't sweep them), the daily pair
// counts from before yesterday, and rated-fight records older than 2 days.
async function tidy(env) {
  if (!env.FIREBASE_SECRET) return;
  const d = db(env), now = Date.now(), upd = {};
  const old = (await d.oldest('rooms', now - 3600000, 200)) || {};
  for (const id of Object.keys(old)) upd['rooms/' + id] = null;
  const keep = new Date(now - 2 * 86400000).toISOString().slice(0, 10);
  for (const day of await d.keys('pairs')) if (day < keep) upd['pairs/' + day] = null;
  // rated fights: only needed while their room is around (so a fight isn't rated twice)
  const rated = (await d.oldest('rated', now - 2 * 86400000, 500)) || {};
  for (const k of Object.keys(rated)) upd['rated/' + k] = null;
  if (Object.keys(upd).length) await d.patch('', upd);
}

// ---------- /api/forget: "Delete everything" (P-SEC-3) ----------
// The app's Profile → "Delete everything" sends the player's Firebase ID token
// (Authorization: Bearer <token>). We check Google signed it, then delete everything the
// game keeps about that account: the account save, the Reef Rating, rooms they host, their
// seat and chat in other rooms, their quick-match slot, their pair counts and their rated
// fight records. Then we delete the sign-in account itself. Safe to call again: a second
// call finds nothing left and answers the same.
// Answers: { ok: true, account: 'deleted' }, or { ok: true, account: 'sign-in-again' }
// (data gone, but Firebase wants a fresh sign-in before it deletes the account: sign in
// and call again), or { error: { code, message } }.
const PROJECT = 'jelly-drift';
const API_KEY = 'AIzaSyCdO-Cw2vSqIafzrJnCHcUDxGipf6HwAN4'; // the web game's public Firebase key (www/firebase-config.js)
const GOOGLE_KEYS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const fail = (code, message, status) => json({ error: { code, message } }, status);
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
let keyCache = null; // { keys, until }

async function googleKeys(fresh) {
  if (!fresh && keyCache && keyCache.until > Date.now()) return keyCache.keys;
  const r = await fetch(GOOGLE_KEYS);
  const age = /max-age=(\d+)/.exec(r.headers.get('Cache-Control') || '');
  keyCache = { keys: (await r.json()).keys || [], until: Date.now() + (age ? +age[1] : 3600) * 1000 };
  return keyCache.keys;
}

/** The token's claims if Google signed it for this project and it hasn't run out; else null. */
export async function verifyIdToken(token, deps = {}) {
  const project = deps.project || PROJECT, keys = deps.keys || googleKeys, now = Date.now() / 1000;
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  let head, c;
  try { head = JSON.parse(new TextDecoder().decode(b64u(parts[0]))); c = JSON.parse(new TextDecoder().decode(b64u(parts[1]))); } catch (e) { return null; }
  if (!head || head.alg !== 'RS256' || !head.kid || !c) return null;
  if (c.aud !== project || c.iss !== 'https://securetoken.google.com/' + project) return null;
  if (typeof c.sub !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(c.sub)) return null;
  if (!(c.exp > now) || !(c.iat <= now + 300) || !(c.auth_time <= now + 300)) return null;
  let jwk = (await keys(false)).find((k) => k.kid === head.kid);
  if (!jwk) jwk = (await keys(true)).find((k) => k.kid === head.kid); // Google turned its keys over
  if (!jwk) return null;
  try {
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const good = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    return good ? c : null;
  } catch (e) { return null; }
}

/** Everything to delete for this account, as one multi-path update (null = delete). */
async function forgetPaths(d, uid) {
  const mine = (id) => typeof id === 'string' && id.startsWith(uid + '-');
  const now = Date.now();
  const [rooms, open, pairs, rated] = await Promise.all([
    d.get('rooms'), d.get('open'), d.get('pairs'),
    // rated fights older than 2 days are cleared by the hourly tidy anyway
    fetchJson(d.url('rated') + '&orderBy=%22ts%22&startAt=' + (now - 3 * 86400000)),
  ]);
  const upd = { ['users/' + uid]: null, ['ratings/' + uid]: null };
  for (const [id, r] of Object.entries(rooms || {})) {
    if (!r || typeof r !== 'object') continue;
    if (mine(r.host)) { upd['rooms/' + id] = null; continue; } // a room they host goes as a whole
    for (const seat of Object.keys(r.p || {})) if (mine(seat)) upd['rooms/' + id + '/p/' + seat] = null;
    for (const seat of Object.keys(r.kick || {})) if (mine(seat)) upd['rooms/' + id + '/kick/' + seat] = null;
    for (const [k, m] of Object.entries(r.chat || {})) if (m && mine(m.u)) upd['rooms/' + id + '/chat/' + k] = null;
    // the rest of a room (fight results with their nickname) goes with the room within the hour
  }
  for (const [mode, o] of Object.entries(open || {})) if (o && mine(o.host)) upd['open/' + mode] = null;
  for (const [day, all] of Object.entries(pairs || {})) for (const k of Object.keys(all || {})) if (k.split('_').includes(uid)) upd['pairs/' + day + '/' + k] = null;
  for (const [k, v] of Object.entries(rated || {})) if (v && v.changes && Object.keys(v.changes).some(mine)) upd['rated/' + k] = null;
  return upd;
}
const fetchJson = (u) => fetch(u).then((r) => (r.ok ? r.json() : null));

/** Delete the Firebase sign-in account. 'deleted' (also when it was already gone) or 'sign-in-again'. */
async function deleteAuthUser(idToken, deps) {
  const base = deps.identity || 'https://identitytoolkit.googleapis.com';
  const r = await fetch(base + '/v1/accounts:delete?key=' + (deps.apiKey || API_KEY), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }),
  });
  if (r.ok) return 'deleted';
  const why = String(((await r.json().catch(() => ({}))).error || {}).message || '');
  if (/USER_NOT_FOUND/.test(why)) return 'deleted';
  if (/CREDENTIAL_TOO_OLD|TOKEN_EXPIRED|INVALID_ID_TOKEN|USER_DISABLED/.test(why)) return 'sign-in-again';
  throw new Error('auth delete: ' + why);
}

export async function forget(request, env, deps = {}) {
  if (!env.FIREBASE_SECRET) return fail('not-set-up', 'Deleting is not set up yet.', 503);
  const m = /^Bearer (\S+)$/.exec(request.headers.get('Authorization') || '');
  const claims = m && (await (deps.verify || verifyIdToken)(m[1], deps));
  if (!claims) return fail('sign-in', 'Please sign in again, then try once more.', 401);
  const d = db(env);
  const upd = await forgetPaths(d, claims.sub);
  if (!(await d.patch('', upd))) throw new Error('database delete failed');
  const account = await deleteAuthUser(m[1], deps);
  return json({ ok: true, account });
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
    if (path === '/api/forget') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (request.method !== 'POST') return fail('post-only', 'POST only', 405);
      try { return await forget(request, env); } catch (e) { return fail('failed', 'Something went wrong. Nothing more was changed; please try again.', 500); }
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
