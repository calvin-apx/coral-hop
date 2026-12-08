/* Jelly Drift — the one place the lobby chat rules live.
 *
 * The game (online.js, lobby.js) and the database rules both read this file:
 * scripts/make-rules.js builds database.rules.json from it, and the smoke test
 * fails if the two drift apart. Change the rules here, then run
 * `node scripts/make-rules.js` and publish database.rules.json in the Firebase
 * console (Realtime Database → Rules).
 *
 *  - Preset phrases work in every room. A message is the phrase's number, and
 *    each phone shows its own copy of the words. Keep the order: a message is
 *    an index into this list (builds are kept apart by version).
 *  - Typed messages work in friend rooms only (public rooms with strangers get
 *    the preset phrases only: the owner's decision D4, 2026-12-08). They are at most
 *    TEXT_MAX letters, and never carry links, email addresses, @handles or
 *    phone numbers (7 or more digits). Rude words are starred out on every
 *    phone that shows the message.
 */
(function (root) {
  'use strict';
  const PHRASES = ['Hi', 'Good luck', 'Have fun', 'Ready?', 'Wait for me', "Let's go", 'Good game', 'Nice swim', 'Wow', 'So close', 'Again?', 'Bye'];
  const TEXT_MAX = 80;  // letters in a typed message
  const NAME_MAX = 16;  // letters in a nickname

  // What a typed message may never contain. The database rules use the same
  // patterns (written for its simpler regex engine), so an altered copy of the
  // game can't get them through either.
  const BLOCK = {
    link: '(https?:|www[.]|[a-z0-9][.](com|net|org|io|gg|me|ly|co|tv|app|xyz|link|be|us|uk|ph|info|site)([^a-z]|$))',
    email: '[^ @]+@[^ @]+[.][a-z][a-z]',
    handle: '(^|[ ])@[a-z0-9_.][a-z0-9_.]',
    digits: '([0-9][ .()-]*){7}',
  };
  // The same tests as the database writes them: it only accepts ^ and $ at the very start
  // and end of a pattern, so "at the start" and "at the end" each get a pattern of their own.
  // (tests/rules checks that both lists block exactly the same texts.)
  const BLOCK_DB = {
    link: '(https?:|www[.])',
    site: '[a-z0-9][.](com|net|org|io|gg|me|ly|co|tv|app|xyz|link|be|us|uk|ph|info|site)[^a-z]',
    siteEnd: '[a-z0-9][.](com|net|org|io|gg|me|ly|co|tv|app|xyz|link|be|us|uk|ph|info|site)$',
    email: '[^ @]+@[^ @]+[.][a-z][a-z]',
    handle: '[ ]@[a-z0-9_.][a-z0-9_.]',
    handleStart: '^@[a-z0-9_.][a-z0-9_.]',
    digits: '([0-9][ .()-]*){7}',
  };

  const BLOCK_RE = Object.values(BLOCK).map((s) => new RegExp(s, 'i'));

  // Rude words. A word ending in * also catches longer words that start with
  // it; a space inside an entry matches any gap between words.
  const RUDE = ('fuck*,shit*,bitch*,bastard*,asshole*,ass,arse*,dick,dicks,dickhead*,cock,cocks,cunt*,pussy*,whore*,slut*,fag,fags,faggot*,' +
    'nigger*,nigga*,retard*,wank*,twat*,prick*,bollock*,piss*,crap*,damn*,douche*,motherf*,sex,sexy,porn*,nude*,naked*,boob*,tits,' +
    'penis*,vagina*,rape*,kys,stfu,wtf,milf*,hoe,hoes,thot*,kill yourself,kill urself,go die').split(',');
  const RUDE_RE = new RegExp('\\b(?:' + RUDE.map((w) => w.replace(/\*/g, '[a-z]*').replace(/ /g, '\\s+')).join('|') + ')\\b', 'g');
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', '$': 's', '!': 'i' };

  // control characters and invisible marks are dropped
  const HIDDEN = new RegExp('[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]', 'g');

  /** Tidy a typed message. { text } to send or show (rude words starred), or { blocked: why }. */
  function cleanText(raw) {
    const s = String(raw == null ? '' : raw).replace(HIDDEN, '').replace(/\s+/g, ' ').trim();
    if (!s) return { text: '' };
    if (s.length > TEXT_MAX) return { blocked: 'long' };
    const hit = Object.keys(BLOCK).find((k, i) => BLOCK_RE[i].test(s));
    if (hit) return { blocked: hit };
    // Look for rude words in a copy with look-alike symbols swapped for letters
    // (same length, so the stars land on the right letters of the original).
    const plain = s.toLowerCase().replace(/[013457@$!]/g, (c) => LEET[c]);
    let out = s;
    plain.replace(RUDE_RE, (w, at) => { out = out.slice(0, at) + '*'.repeat(w.length) + out.slice(at + w.length); return w; });
    return { text: out };
  }

  /**
   * Check a nickname the player typed. { name } if it can be used, or { error } with a
   * kid-friendly reason. 2 to NAME_MAX letters; letters, numbers, spaces and - ' . _ only;
   * at most 3 digits (no phone numbers); no links or emails; no rude words.
   */
  function cleanName(raw) {
    const s = String(raw == null ? '' : raw).replace(HIDDEN, '').replace(/\s+/g, ' ').trim();
    if (s.length < 2) return { error: 'Use at least 2 letters.' };
    if (s.length > NAME_MAX) return { error: 'Use ' + NAME_MAX + ' letters or fewer.' };
    if (!/^[\p{L}\p{N} '._-]+$/u.test(s)) return { error: 'Use letters, numbers and spaces only.' };
    if (!/\p{L}/u.test(s)) return { error: 'Add at least one letter.' };
    if ((s.match(/[0-9]/g) || []).length > 3 || BLOCK_RE.some((re) => re.test(s))) return { error: 'Names can\u2019t have phone numbers or links.' };
    const plain = s.toLowerCase().replace(/[013457@$!]/g, (c) => LEET[c]);
    // letters spelled out one at a time ("f u c k", "f.u.c.k") are joined up first;
    // whole words only, so "Grape Jelly" and "Peacock" stay fine
    const joined = plain.replace(/(^|[ '._-])((?:[a-z][ '._-]){2,}[a-z])(?=$|[ '._-])/g, (all, pre, run) => pre + run.replace(/[ '._-]/g, ''));
    RUDE_RE.lastIndex = 0;
    const rude = RUDE_RE.test(joined);
    RUDE_RE.lastIndex = 0;
    if (rude) return { error: 'Please pick a kinder name.' };
    return { name: s };
  }

  /**
   * Is this stored message allowed? The same test the database rules make.
   * m: { u, n, p } (a phrase) or { u, n, t } (typed). friend: is this a friend room
   * (a 4-letter code)? Typed messages are allowed only there.
   */
  function allowed(m, friend) {
    if (!m || typeof m !== 'object' || typeof m.u !== 'string' || typeof m.n !== 'string' || m.n.length > NAME_MAX) return false;
    const keys = Object.keys(m);
    if (!keys.every((k) => k === 'u' || k === 'n' || k === 'p' || k === 't')) return false;
    if ('p' in m) return !('t' in m) && Number.isInteger(m.p) && m.p >= 0 && m.p < PHRASES.length;
    return !!friend && typeof m.t === 'string' && m.t.length >= 1 && m.t.length <= TEXT_MAX && !BLOCK_RE.some((re) => re.test(m.t));
  }

  const api = { PHRASES, TEXT_MAX, NAME_MAX, BLOCK, BLOCK_DB, cleanText, cleanName, allowed };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JellyChat = api;
})(typeof window !== 'undefined' ? window : this);
