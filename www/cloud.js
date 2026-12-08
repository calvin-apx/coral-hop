/* Jelly Drift — account save: a signed-in player's progress follows them to
 * every phone and computer.
 *
 * Progress lives on the device (localStorage). When the player is signed in
 * (Google, Facebook or Apple; not a guest), a copy is kept in the database at
 * users/<account id>/save, which only that account can read or write.
 *  - On each start, and right after signing in, the device's progress and the
 *    account's are merged and the result is kept in both places. Nothing is
 *    lost: every pet owned on either (at its higher stage), every item bought
 *    on either, the higher best and win counts. Pearls are counted like a bank
 *    account: the account's pearls, plus what this device earned (or spent)
 *    since it last synced. The device remembers its pearls at that moment
 *    (jd_synced: { uid, pearls }); a device that never synced with this account
 *    brings all of its pearls. So nothing earned anywhere is lost, and pearls
 *    spent on one phone don't come back on the other.
 *  - After that, every change on the device is sent up (a couple of seconds
 *    later, and at once when the app is closed).
 * If the merge changes this device's progress the game reloads to show it
 * (never mid-swim).
 * Only progress that belongs to no account is ever merged in. A device that
 * last synced with another account (a shared phone, a second Google account)
 * holds that account's progress, so it is swapped for this account's instead:
 * otherwise switching accounts would copy pearls and pets from one to the other.
 */
(function (root) {
  'use strict';
  // What is saved: the pets (and pearls, items, styles), best swim, fight wins, nickname.
  const KEYS = ['jd_pets', 'jd_best_coral', 'jd_fights', 'jd_nick'];
  const STAMP = 'jd_saved_at'; // when this device's progress last changed
  const SYNCED = 'jd_synced';  // { uid, pearls }: this device's pearls when it last synced with that account

  const parse = (v) => { try { return JSON.parse(v); } catch (e) { return null; } };

  // ---------- the merge (pure; tests call it) ----------
  // a: this device, b: the account. base: this device's pearls when it last synced
  // with this account (0 if it never did), so a.pearls - base is what it earned since.
  function mergePets(a, b, aNewer, base) {
    if (!a || !a.owned) return b;
    if (!b || !b.owned) return a;
    // a save from an older version of the pet list can't be mixed: keep the newer list's
    const ver = (x) => (x.gen || 1) * 1000 + (x.ids || 1);
    if (ver(a) !== ver(b)) return ver(a) > ver(b) ? a : b;
    const newer = aNewer ? a : b, older = aNewer ? b : a;
    const out = Object.assign({}, older, newer);
    out.owned = {};
    for (const id of new Set([...Object.keys(a.owned), ...Object.keys(b.owned)])) {
      const x = a.owned[id], y = b.owned[id];
      if (!x || !y) { out.owned[id] = x || y; continue; }
      // the further-grown one; level stage: more swims done; level again: the newer save's
      const pick = (x.stage || 0) !== (y.stage || 0) ? ((x.stage || 0) > (y.stage || 0) ? x : y)
        : (x.passes || 0) !== (y.passes || 0) ? ((x.passes || 0) > (y.passes || 0) ? x : y) : (aNewer ? x : y);
      out.owned[id] = pick;
    }
    out.items = Object.assign({}, older.items || {}, newer.items || {});
    out.milestones = Object.assign({}, older.milestones || {}, newer.milestones || {});
    out.pearls = Math.max(0, (b.pearls || 0) + (a.pearls || 0) - (base || 0));
    out.selected = out.owned[newer.selected] ? newer.selected : out.owned[older.selected] ? older.selected : Number(Object.keys(out.owned)[0]);
    return out;
  }
  function mergeFights(a, b) {
    a = a || {}; b = b || {};
    const out = Object.assign({}, b, a);
    for (const k of ['duel', 'team', 'death']) if (k in a || k in b) out[k] = Math.max(a[k] || 0, b[k] || 0);
    if (a.day && b.day && a.day === b.day) out.paid = Math.max(a.paid || 0, b.paid || 0); // today's win bonuses, counted once
    return out;
  }
  /**
   * Merge this device's save with the account's ({ jd_pets: string, ..., at }).
   * base: this device's pearls at its last sync with this account (0 or null: never).
   * The result says whether each side changed, and pearls: the merged count.
   */
  function merge(here, there, base) {
    const hereNewer = (here.at || 0) >= (there.at || 0);
    const out = { at: Math.max(here.at || 0, there.at || 0) };
    const pets = mergePets(parse(here.jd_pets), parse(there.jd_pets), hereNewer, base);
    if (pets) out.jd_pets = JSON.stringify(pets);
    out.pearls = pets ? pets.pearls || 0 : 0;
    const best = Math.max(parseInt(here.jd_best_coral || '0', 10) || 0, parseInt(there.jd_best_coral || '0', 10) || 0);
    if (best) out.jd_best_coral = String(best);
    const fights = mergeFights(parse(here.jd_fights), parse(there.jd_fights));
    if (Object.keys(fights).length) out.jd_fights = JSON.stringify(fights);
    const nick = (hereNewer ? here.jd_nick || there.jd_nick : there.jd_nick || here.jd_nick);
    if (nick) out.jd_nick = nick;
    // Keys this version of the game doesn't keep itself (the phone app saves more, e.g. the
    // daily streak and the reef) are carried over as they are, so saving here never deletes
    // them from the account. Either side may have them; the newer side's copy wins.
    const keys = new Set(Object.keys(there).concat(Object.keys(here)));
    keys.forEach((k) => {
      if (!/^jd_/.test(k) || KEYS.includes(k)) return;
      const first = hereNewer ? here : there, second = hereNewer ? there : here;
      const v = typeof first[k] === 'string' ? first[k] : second[k];
      if (typeof v === 'string') out[k] = v;
    });
    const same = (x) => KEYS.every((k) => (x[k] || null) === (out[k] || null));
    return { save: out, hereChanged: !same(here), thereChanged: !same(there) };
  }

  const api = { KEYS, merge, mergePets, mergeFights };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.JellyCloud = api;

  // ---------- on the device ----------
  const ls = root.localStorage;
  let uid = null, db = null, timer = 0, ready = false;
  function readHere() {
    const out = {};
    try { for (const k of KEYS) { const v = ls.getItem(k); if (v != null) out[k] = v; } out.at = parseInt(ls.getItem(STAMP) || '0', 10) || 0; } catch (e) {}
    return out;
  }
  const ref = () => db.ref('users/' + uid + '/save');
  const pearlsHere = () => { try { return (parse(ls.getItem('jd_pets')) || {}).pearls || 0; } catch (e) { return 0; } };
  function baseFor(id) {
    try { const v = parse(ls.getItem(SYNCED)); return v && v.uid === id ? v.pearls || 0 : 0; } catch (e) { return 0; }
  }
  const setBase = (p) => { try { setItem.call(ls, SYNCED, JSON.stringify({ uid, pearls: p })); } catch (e) {} };
  // Send this device's changes up: merged into the account's save in one step
  // (another device may have saved meanwhile), adding the pearls earned here since the last sync.
  function upload() {
    clearTimeout(timer); timer = 0;
    if (!uid || !db || !ready) return;
    let sentFrom = 0;
    ref().transaction((there) => {
      sentFrom = pearlsHere();
      const m = merge(readHere(), there || {}, baseFor(uid));
      const save = Object.assign({}, m.save); delete save.pearls;
      return save;
    }).then((r) => { if (r.committed) setBase(sentFrom); })
      .catch((e) => console.warn('[cloud] could not save to your account:', e && e.message));
  }
  // Every change to a saved key is stamped, and sent up a moment later.
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this !== ls || !KEYS.includes(k)) return;
    setItem.call(this, STAMP, String(Date.now()));
    if (uid && ready && !timer) timer = setTimeout(upload, 2000);
  };
  root.addEventListener('pagehide', () => { if (timer) upload(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) upload(); });

  function reloadWhenFree() {
    if (document.body.classList.contains('playing')) { setTimeout(reloadWhenFree, 2000); return; }
    root.location.reload();
  }

  // Signed in: merge with the account's save, then keep it up to date.
  async function attach(user, fb) {
    if (!user || user.isAnonymous) { uid = null; ready = false; return; }
    if (uid === user.uid) return;
    uid = user.uid; db = fb.database(); ready = false;
    try {
      const there = (await ref().once('value')).val() || {};
      if (uid !== user.uid) return; // signed out meanwhile
      const last = parse(ls.getItem(SYNCED));
      if (last && last.uid && last.uid !== uid) { // this device holds another account's progress
        for (const k of KEYS) { if (there[k] != null) setItem.call(ls, k, there[k]); else ls.removeItem(k); }
        setItem.call(ls, STAMP, String(there.at || 0));
        setBase(pearlsHere());
        ready = true;
        reloadWhenFree(); // show this account's pets (or its first egg)
        return;
      }
      const m = merge(readHere(), there, baseFor(uid));
      if (m.hereChanged) {
        for (const k of KEYS) { if (m.save[k] != null) setItem.call(ls, k, m.save[k]); }
        setItem.call(ls, STAMP, String(m.save.at || Date.now()));
      }
      // This device now holds the account's pearls: earnings from here on are counted from them.
      if (m.thereChanged) {
        const save = Object.assign({}, m.save); delete save.pearls;
        await ref().set(save);
      }
      setBase(m.save.pearls);
      ready = true;
      if (m.hereChanged) reloadWhenFree(); // show the account's pets
    } catch (e) {
      console.warn('[cloud] could not read your account save:', e && e.message);
    }
  }

  if (root.JellyFirebase) root.JellyFirebase.then((fb) => {
    if (!fb) return;
    fb.auth().onAuthStateChanged((user) => attach(user, fb));
  });
  root.JellyCloud.saveNow = upload;
  root.JellyCloud.get = () => ({ uid, ready });
})(typeof window !== 'undefined' ? window : globalThis);
