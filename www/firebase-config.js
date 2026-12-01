/* Real-player fights switch on when this holds your Firebase web app config.
 *
 * 1. console.firebase.google.com → your project → Project settings → Your apps
 *    → add a Web app → copy the firebaseConfig object.
 * 2. Build → Realtime Database → Create database, then paste the contents of
 *    database.rules.json (in the project root) into its Rules tab.
 * 3. Build → Authentication → Sign-in method → enable "Anonymous".
 * 4. Replace null below with the config, e.g.
 *
 *    window.JELLY_FIREBASE = {
 *      apiKey: '...',
 *      authDomain: 'your-project.firebaseapp.com',
 *      databaseURL: 'https://your-project-default-rtdb.firebaseio.com',
 *      projectId: 'your-project',
 *      appId: '...',
 *    };
 *
 * While it is null, fights use computer rivals only.
 *
 * These values identify the project; they are not secrets. The database
 * rules (database.rules.json) are what protect the data.
 */
window.JELLY_FIREBASE = {
  apiKey: 'AIzaSyCdO-Cw2vSqIafzrJnCHcUDxGipf6HwAN4',
  authDomain: 'jelly-drift.firebaseapp.com',
  databaseURL: 'https://jelly-drift-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'jelly-drift',
  appId: '1:320209554200:web:80fc2fe2acd9f7d55f2c6d',
};
