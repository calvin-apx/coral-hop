/* Jelly Drift — Reef Rating: a player's skill number from online fights against
 * real players, like an MMR. Shared by the game (ranks, what to show) and the
 * server (worker.js), which alone works out and saves ratings.
 *
 * Everyone starts at START. After a fight each real player is compared with
 * every other real player in it (Elo): placing above someone counts as a win
 * against them, level as half. Beating someone rated higher gains more.
 * The first PLACEMENT fights move twice as far, so a new player finds their
 * level quickly; until then their rank shows as "Placing".
 *
 * A fight is rated only when it is a real contest: two or more different
 * accounts (two tabs of one account don't count), and at least one beaten
 * player passed MIN_CORAL coral (the same rule as the win bonus), and every
 * report is possible (nobody swam faster than the reef moves). Two accounts
 * rate at most PAIR_PER_DAY fights against each other a day.
 * Team fights are not rated yet. Computer rivals never count.
 */
(function (root) {
  'use strict';
  const START = 1000, K = 32, PLACEMENT = 5, MIN_CORAL = 5, PAIR_PER_DAY = 5;
  // The reef's numbers (game.js): the fastest it scrolls, where the first coral
  // is and how far apart they are. Used to check that a report is possible.
  const SPEED_MAX = 215, FIRST = 560 - 96, SPACING = 260;

  // Set for a small player base (the balance judge): ratings stay near 1000, so
  // the top ranks sit low enough to be reached. Raise them once there are 200+
  // rated players, by percentile (about 15/35/30/12/6/2%).
  const RANKS = [
    { name: 'Plankton', from: 0 },
    { name: 'Shrimp', from: 900 },
    { name: 'Seahorse', from: 1050 },
    { name: 'Octopus', from: 1150 },
    { name: 'Shark', from: 1250 },
    { name: 'Leviathan', from: 1350 },
  ];

  /** The rank for a saved rating ({ r, n }) or none yet. */
  function rank(rec) {
    const n = (rec && rec.n) || 0, r = rec && rec.r != null ? rec.r : START;
    if (n < PLACEMENT) return { name: 'Placing', placing: true, played: n, of: PLACEMENT, r };
    let k = RANKS[0];
    for (const x of RANKS) if (r >= x.from) k = x;
    return { name: k.name, placing: false, r };
  }

  /** A seat id is the account id, a dash and a code for that copy of the game. */
  const account = (id) => String(id).replace(/-[^-]*$/, '');

  /**
   * Who placed where. fight: { at, roster: [{ id, bot }] }, states: { id: { d, s, a, w, t } }.
   * Returns null while someone is still swimming (and was heard from lately),
   * else { players: [{ id, acc, d, s, place }] } ordered best first, or { skip: why }.
   */
  function standings(fight, states, now) {
    if (!fight || !Array.isArray(fight.roster)) return { skip: 'no fight' };
    if (fight.mode === 'team') return { skip: 'team fights are not rated yet' };
    // A computer rival is any seat flagged bot, or named like one ('bot…'), or without the
    // '<account>-<code>' shape every real seat has: a made-up "player" in a line-up never counts.
    const humans = fight.roster.filter((e) => e && !e.bot && typeof e.id === 'string' && !/^bot/.test(e.id) && /^[^-]+-[^-]+$/.test(e.id));
    const players = [];
    for (const e of humans) {
      const v = (states && states[e.id]) || null;
      // Never reported: left before the start, or a name put in a line-up they
      // weren't in. Only a player can write their own reports (database rules).
      if (!v) continue;
      const t = Math.min(v.t || fight.at, now);
      if (v.a && !v.w && now - t < 20000 && now - fight.at < 600000) return null; // still swimming
      // possible? no faster than the reef, no more coral than the distance holds
      const secs = Math.max(0, (t - fight.at) / 1000);
      if ((v.d || 0) > SPEED_MAX * secs + 400) return { skip: 'impossible distance' };
      if ((v.s || 0) > Math.max(0, ((v.d || 0) - FIRST) / SPACING) + 2) return { skip: 'impossible coral' };
      players.push({ id: e.id, acc: account(e.id), d: v.d || 0, s: v.s || 0, won: !!v.w });
    }
    if (new Set(players.map((p) => p.acc)).size < 2) return { skip: 'one account' };
    if (new Set(players.map((p) => p.acc)).size < players.length) return { skip: 'one account in two seats' };
    // The winner (last one swimming) first, then by distance.
    players.sort((a, b) => (b.won - a.won) || (b.d - a.d));
    players.forEach((p, i) => {
      const prev = players[i - 1];
      p.place = prev && !p.won && !prev.won && prev.d === p.d ? prev.place : i + 1;
    });
    if (!players.slice(1).some((p) => p.s >= MIN_CORAL)) return { skip: 'no beaten player passed ' + MIN_CORAL + ' coral' };
    return { players };
  }

  /**
   * New ratings. players: standings().players; recs: { acc: { r, n } } (missing = new).
   * Returns { acc: { from, to, n } }.
   */
  function rate(players, recs) {
    const out = {};
    const cur = (p) => (recs[p.acc] && recs[p.acc].r != null ? recs[p.acc].r : START);
    for (const p of players) {
      const n = (recs[p.acc] && recs[p.acc].n) || 0;
      let sum = 0;
      for (const q of players) {
        if (q === p) continue;
        const score = p.place < q.place ? 1 : p.place === q.place ? 0.5 : 0;
        const expect = 1 / (1 + Math.pow(10, (cur(q) - cur(p)) / 400));
        sum += score - expect;
      }
      const k = (n < PLACEMENT ? 2 * K : K) / Math.max(1, players.length - 1) * (players.length > 2 ? 1.5 : 1);
      const to = Math.max(0, Math.round(cur(p) + k * sum));
      out[p.acc] = { from: cur(p), to, n: n + 1 };
    }
    return out;
  }

  const api = { START, K, PLACEMENT, MIN_CORAL, PAIR_PER_DAY, RANKS, rank, account, standings, rate };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.JellyRating = api;
})(typeof window !== 'undefined' ? window : globalThis);
