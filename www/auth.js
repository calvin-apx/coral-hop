/* Jelly Drift — sign-in.
 *
 * Standard mobile-game pattern: social sign-in (Google / Facebook, plus Apple on
 * iOS) with a "Play as guest" escape hatch. A new player is not asked on
 * launch: the egg and the map come first, and the sheet is offered once the
 * player is back on the map after their first run (see maybeAsk). It is always
 * reachable from Shell House on the map.
 *
 * In the installed phone app the buttons call the native Firebase
 * Authentication plugin (@capacitor-firebase/authentication) through the
 * Capacitor bridge. In a browser (the web version) they use Firebase's own
 * pop-up sign-in, which needs the config in firebase-config.js; without it
 * only guest play is available.
 *
 * In the Expo app (mobile/), the game runs in a WebView, where Google refuses
 * its sign-in page. There the app signs in natively (the phone's browser) and
 * hands the Google ID token to this page, which signs Firebase in with it, the
 * same way linkWeb() does for the Capacitor apps. The app says it is there
 * with window.JellyDriftApp ({ signIn: ['google.com'] }) and is reached through
 * window.ReactNativeWebView.postMessage; it answers by calling
 * JellyAuth.appResult({ id, idToken, accessToken } | { id, cancelled } | { id, error }).
 */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const cap = window.Capacitor;
  const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const platform = cap && cap.getPlatform ? cap.getPlatform() : 'web';
  const plugin = () => (isNative && cap.Plugins ? cap.Plugins.FirebaseAuthentication : null);
  // The Expo app's WebView (never together with Capacitor).
  const shell = !isNative && window.ReactNativeWebView && window.JellyDriftApp ? window.JellyDriftApp : null;
  const shellCan = (providerId) => !!(shell && Array.isArray(shell.signIn) && shell.signIn.includes(providerId));

  // Web sign-in: the firebase object once it has loaded, else null.
  let webFb = null;

  const KEY = 'jd_session';
  let session = null; // { mode: 'guest' } | { mode: 'user', uid, name, email, photo, provider }

  function load() {
    try { session = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { session = null; }
  }
  function save() {
    try {
      if (session) localStorage.setItem(KEY, JSON.stringify(session));
      else localStorage.removeItem(KEY);
    } catch (e) {}
  }

  const PROVIDER_NAMES = { 'google.com': 'Google', 'facebook.com': 'Facebook', 'apple.com': 'Apple' };

  function toSession(user, providerId) {
    return {
      mode: 'user',
      uid: user.uid,
      name: user.displayName || (user.email ? user.email.split('@')[0] : 'Player'),
      email: user.email || '',
      photo: user.photoUrl || user.photoURL || '',
      provider: providerId,
    };
  }

  // ---------- UI ----------
  function msg(text) { $('auth-msg').textContent = text || ''; }

  function renderChip() {
    const signedIn = session && session.mode === 'user';
    const name = signedIn ? session.name : 'Guest · Sign in';
    $('account-name').textContent = name;
    const old = $('account-avatar');
    let el;
    if (signedIn && session.photo) {
      el = document.createElement('img');
      el.src = session.photo; el.alt = '';
      el.referrerPolicy = 'no-referrer';
    } else {
      el = document.createElement('span');
      el.className = 'dot';
      el.textContent = signedIn ? session.name.charAt(0).toUpperCase() : '?';
    }
    el.id = 'account-avatar';
    old.replaceWith(el);
  }

  // The sign-in sheet. Signed in, the account lives in Shell House (the Profile tab) instead.
  function open() {
    if (session && session.mode === 'user') { if (window.ReefMap) window.ReefMap.show('profile'); return; }
    msg('');
    document.body.classList.add('auth-open');
  }
  function close() {
    document.body.classList.remove('auth-open');
    if (window.ReefMap) window.ReefMap.render(); // Shell House shows the new account state
  }

  // Offer sign-in to a player who has no session yet, but only after they have
  // swum once, and never on top of the egg or another screen.
  function maybeAsk() {
    if (session) return;
    let ran = false;
    try { ran = !!localStorage.getItem('jd_ran'); } catch (e) {}
    if (!ran || /(egg|evo|pets|style|lobby|auth)-open/.test(document.body.className)) return;
    open();
  }

  function busy(on) {
    for (const b of document.querySelectorAll('#auth .btn')) b.disabled = on;
  }

  // ---------- actions ----------
  async function signIn(providerId) {
    const p = plugin();
    const label = PROVIDER_NAMES[providerId];
    if (!p && !webFb) {
      msg('Sign-in is not switched on yet. Play as guest for now.');
      return;
    }
    const method = { 'google.com': 'signInWithGoogle', 'facebook.com': 'signInWithFacebook', 'apple.com': 'signInWithApple' }[providerId];
    busy(true); msg('Opening ' + label + '…');
    try {
      let result;
      if (p) { result = await p[method](); await linkWeb(providerId, result); }
      else if (shell) {
        if (!shellCan(providerId)) throw new Error('not-in-app');
        const t = await askShell(providerId);
        const A = webFb.auth;
        result = await webFb.auth().signInWithCredential(A.GoogleAuthProvider.credential(t.idToken, t.accessToken || null));
      } else {
        const A = webFb.auth;
        const provider = providerId === 'google.com' ? new A.GoogleAuthProvider()
          : providerId === 'facebook.com' ? new A.FacebookAuthProvider() : new A.OAuthProvider('apple.com');
        result = await webFb.auth().signInWithPopup(provider); // must be the first await, or browsers block the pop-up
      }
      if (!result || !result.user) throw new Error('No account returned');
      session = toSession(result.user, providerId);
      save(); renderChip(); close();
    } catch (err) {
      const text = String((err && (err.message || err.code)) || err);
      // Backing out of the provider's own screen is not an error worth shouting about.
      msg(/cancel|popup-closed/i.test(text) ? 'Sign-in cancelled.'
        : /not-set-up|not-in-app/i.test(text) ? label + ' sign-in is not ready in this app yet. Play as guest for now.'
        : /popup-blocked/i.test(text) && !shell ?'Your browser blocked the sign-in window. Allow pop-ups and try again.' : 'Could not sign in with ' + label + '. Please try again.');
      console.warn('[auth] ' + providerId + ' sign-in failed:', text);
    } finally {
      busy(false);
    }
  }

  // Phone app: sign the database's (web) side in with the same account, so the
  // account save (cloud.js) and fights use it. Best effort: sign-in still works without.
  async function linkWeb(providerId, result) {
    try {
      const fb = await window.JellyFirebase, c = result && result.credential;
      if (!fb || !c) return;
      const A = fb.auth;
      const cred = providerId === 'google.com' ? A.GoogleAuthProvider.credential(c.idToken || null, c.accessToken || null)
        : providerId === 'facebook.com' ? A.FacebookAuthProvider.credential(c.accessToken)
        : new A.OAuthProvider('apple.com').credential({ idToken: c.idToken, rawNonce: c.nonce });
      await fb.auth().signInWithCredential(cred);
    } catch (e) { console.warn('[auth] could not link the account for saving:', e && e.message); }
  }

  // Expo app: ask it to sign in natively; resolves with { idToken, accessToken }.
  const asks = new Map();
  let askId = 0;
  function askShell(providerId) {
    return new Promise((ok, fail) => {
      const id = ++askId;
      const timer = setTimeout(() => { asks.delete(id); fail(new Error('No answer from the app')); }, 10 * 60 * 1000);
      asks.set(id, { ok, fail, timer });
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'jd-sign-in', provider: providerId, id }));
    });
  }
  function appResult(r) {
    const a = r && asks.get(r.id);
    if (!a) return;
    asks.delete(r.id); clearTimeout(a.timer);
    if (r.idToken) a.ok({ idToken: r.idToken, accessToken: r.accessToken || null });
    else a.fail(new Error(r.cancelled ? 'cancelled' : String(r.error || 'no token')));
  }

  function playAsGuest() {
    session = { mode: 'guest' };
    save(); renderChip(); close();
  }

  async function signOut() {
    busy(true);
    try {
      const p = plugin();
      if (p) {
        await p.signOut();
        const fb = await window.JellyFirebase; // the web side too, back to a guest id for fights
        if (fb && fb.auth().currentUser && !fb.auth().currentUser.isAnonymous) { await fb.auth().signOut(); await fb.auth().signInAnonymously(); }
      }
      else if (webFb) { await webFb.auth().signOut(); await webFb.auth().signInAnonymously(); } // fights still need an id
    } catch (e) { console.warn('[auth] sign-out failed:', e); }
    busy(false);
    session = null;
    save(); renderChip();
    if (window.ReefMap) window.ReefMap.render();
  }

  // Trust the native layer over our cached copy: the account may have been
  // signed out or removed since the last launch.
  async function reconcile() {
    const p = plugin();
    if (!p) return;
    try {
      const { user } = await p.getCurrentUser();
      if (user) {
        const providerId = (session && session.provider) ||
          (user.providerData && user.providerData[0] && user.providerData[0].providerId) || '';
        session = toSession(user, providerId);
      } else if (session && session.mode === 'user') {
        session = null;
      }
      save(); renderChip();
      if (!session) maybeAsk();
    } catch (e) { console.warn('[auth] could not read current user:', e); }
  }

  // ---------- wire up ----------
  // Apple requires its own sign-in wherever other social logins are offered on iOS.
  if (platform === 'ios') $('btn-apple').classList.remove('hidden');
  // The Expo app offers only the sign-ins it can do natively (Google for now).
  if (shell) for (const [id, el] of [['google.com', 'btn-google'], ['facebook.com', 'btn-facebook']]) $(el).classList.toggle('hidden', !shellCan(id));

  $('btn-google').addEventListener('click', () => signIn('google.com'));
  $('btn-facebook').addEventListener('click', () => signIn('facebook.com'));
  $('btn-apple').addEventListener('click', () => signIn('apple.com'));
  $('btn-guest').addEventListener('click', playAsGuest);
  $('account').addEventListener('click', open);
  // Keep taps on the sheet from reaching the game underneath.
  $('auth').addEventListener('pointerdown', (e) => e.stopPropagation());

  load();
  renderChip();
  reconcile();
  // Web version: pick up the account Firebase remembers from last time.
  if (!isNative && window.JellyFirebase) {
    window.JellyFirebase.then((fb) => {
      webFb = fb;
      if (!fb) return;
      fb.auth().onAuthStateChanged((user) => {
        if (!user || user.isAnonymous) return;
        const providerId = (user.providerData && user.providerData[0] && user.providerData[0].providerId) || '';
        session = toSession(user, providerId);
        save(); renderChip();
      });
    });
  }

  window.JellyAuth = {
    get session() { return session; },
    get isOpen() { return document.body.classList.contains('auth-open'); },
    open, close, maybeAsk, signOut, appResult,
  };
})();
