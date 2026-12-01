/* Loads Firebase once, for both sign-in (auth.js) and real-player fights
 * (online.js). window.JellyFirebase is a promise for the firebase object, or
 * for null while firebase-config.js holds no config.
 */
window.JellyFirebase = (async () => {
  const cfg = window.JELLY_FIREBASE;
  if (!cfg) return null;
  // Vendored from the firebase npm package (13.4.0).
  for (const part of ['app', 'auth', 'database']) {
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/firebase-' + part + '-compat.js';
      s.onload = res; s.onerror = () => rej(new Error('could not load ' + s.src));
      document.head.append(s);
    });
  }
  window.firebase.initializeApp(cfg);
  return window.firebase;
})().catch((e) => {
  console.warn('Firebase is off:', e && e.message);
  return null;
});
