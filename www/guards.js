/* Jelly Drift — checks for everything a room hands us (QA BUG-015, the web half of BUG-001;
 * the app has the same checks in src/net/guards.ts).
 *
 * Rooms can be written by any signed-in player, an older build or a script, so what arrives
 * is treated like a form filled in by a stranger: each check returns a clean value (right
 * types, finite numbers in range, names that pass the nickname check, unknown fields
 * dropped) or null, and never throws. online.js ignores whatever fails: a bad seat isn't
 * shown, a bad start is skipped, a bad position is dropped.
 */
(function (root) {
  'use strict';
  const MAX_SEATS = 8;  // the biggest fight is 4; room to grow
  const ID_MAX = 64;    // our ids are "<account id>-<6 letters>", about 36
  const STYLE_MAX = 32; // a hat, eyewear or pattern name

  function make(deps) {
    const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
    const num = (v) => typeof v === 'number' && Number.isFinite(v);
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    /** a short string that is safe in a database path */
    const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= ID_MAX && !/[/.#$[\]]/.test(v);
    const species = () => deps.species() || [];

    /** Another player's nickname, checked like a typed one; otherwise a plain stand-in. */
    function asName(v) {
      const c = typeof v === 'string' ? deps.cleanName(v) : null;
      return c && c.name ? c.name : 'Swimmer';
    }
    function asStyle(v) {
      if (!isObj(v)) return null;
      const out = {};
      for (const k of ['hat', 'eyes', 'pattern']) if (typeof v[k] === 'string' && v[k].length <= STYLE_MAX) out[k] = v[k];
      if (num(v.hue)) out.hue = clamp(v.hue, 0, 360);
      return out;
    }
    /** A pet as another phone describes it. One this build doesn't know swims as the first. */
    function asPet(v) {
      const all = species(), p = isObj(v) ? v : {};
      const id = Number.isInteger(p.id) && p.id >= 0 && p.id < all.length ? p.id : 0;
      const top = Math.max(0, ((all[id] && all[id].stages) || 10) - 1);
      return { id, stage: Number.isInteger(p.stage) ? clamp(p.stage, 0, top) : 0, style: asStyle(p.style) };
    }
    /** One seat (rooms/$room/p/$seat), or null. */
    function asPlayer(v, seat) {
      if (!isObj(v) || !isId(seat)) return null;
      const out = { name: asName(v.name), pet: asPet(v.pet), j: num(v.j) ? v.j : 0 };
      if (typeof v.ready === 'boolean') out.ready = v.ready;
      if (typeof v.here === 'boolean') out.here = v.here;
      if (num(v.ver)) out.ver = v.ver;
      return out;
    }
    /** All the seats of a room, the bad ones left out. */
    function asPlayers(v) {
      const out = {};
      if (!isObj(v)) return out;
      for (const seat of Object.keys(v).slice(0, 64)) { const p = asPlayer(v[seat], seat); if (p) out[seat] = p; }
      return out;
    }
    /** A fight's start (rooms/$room/start), or null: a bad start is skipped, never half-used. */
    function asStart(v) {
      if (!isObj(v) || !num(v.at) || !isId(v.host) || !Array.isArray(v.roster)) return null;
      if (v.roster.length < 1 || v.roster.length > MAX_SEATS) return null;
      const roster = [], ids = new Set();
      for (const e of v.roster) {
        if (!isObj(e) || !isId(e.id) || ids.has(e.id)) return null;
        ids.add(e.id);
        const entry = { id: e.id, name: asName(e.name), pet: asPet(e.pet), team: e.team === 1 ? 1 : 0 };
        if (e.bot === true) entry.bot = true;
        roster.push(entry);
      }
      return { at: v.at, seed: num(v.seed) ? Math.floor(Math.abs(v.seed)) % 2147483647 : 1, host: v.host, roster };
    }
    /** One player's live position in a fight, or null: finite numbers only, in a sane range. */
    function asState(v) {
      if (!isObj(v)) return null;
      const out = {};
      for (const k of ['y', 'v', 'd', 't', 's', 'a', 'w']) {
        const x = v[k];
        if (!num(x)) continue;
        out[k] = k === 'a' || k === 'w' ? (x ? 1 : 0) : k === 't' ? x : clamp(x, -1e7, 1e7);
      }
      return Object.keys(out).length ? out : null;
    }
    /** A Reef Rating record ({ r, n }), or null. */
    function asRating(v) {
      if (!isObj(v)) return null;
      const out = {};
      if (num(v.r)) out.r = clamp(v.r, 0, 10000);
      if (num(v.n)) out.n = clamp(Math.floor(v.n), 0, 1e7);
      return Object.keys(out).length ? out : null;
    }
    /** The open public room for a mode (open/<mode>-v<ver>), or null. */
    function asSlot(v) {
      if (!isObj(v) || !isId(v.id) || !num(v.ts) || !num(v.n) || !isId(v.host)) return null;
      return { id: v.id, ts: v.ts, n: v.n, host: v.host };
    }
    /** What joining with a code needs to know about a room, or null when it isn't a usable room. */
    function asRoomHead(v) {
      if (!isObj(v) || !isId(v.host) || !isObj(v.p)) return null;
      return {
        host: v.host, cap: Number.isInteger(v.cap) ? clamp(v.cap, 1, MAX_SEATS) : 2,
        mode: typeof v.mode === 'string' && v.mode.length <= 16 ? v.mode : 'duel',
        ver: num(v.ver) ? v.ver : 0, started: !!v.start, players: Object.keys(v.p),
        kicked: isObj(v.kick) ? v.kick : {},
      };
    }
    return { MAX_SEATS, isId, asName, asPet, asPlayer, asPlayers, asStart, asState, asRating, asSlot, asRoomHead };
  }

  if (typeof module === 'object' && module.exports) module.exports = { make };
  else root.JellyGuards = make({ species: () => root.Creatures && root.Creatures.SPECIES, cleanName: (s) => root.JellyChat.cleanName(s) });
})(typeof window !== 'undefined' ? window : this);
