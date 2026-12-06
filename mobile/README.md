# Jelly Drift — Expo app

A small Expo (React Native) app that shows the live web game
(https://jelly-drift.jelly-drift.workers.dev) full screen in a WebView.
The game itself lives in `../www` and is not changed here.

## Try it on an iPhone (Expo Go)

1. On the computer, in this folder: `npm install`, then `npx expo start --tunnel ngrok`
   (or `npx expo login` once, then `npx expo start --tunnel`).
2. On the iPhone, install **Expo Go** from the App Store.
3. Open the iPhone **Camera** and point it at the QR code the terminal shows
   (press `c` in the terminal if it is hidden), then tap the banner. It opens in Expo Go.

Expo Go shows its own icon and name; the Jelly Drift icon, name and splash
appear only in a real build.

## Sign-in (Google)

Google refuses sign-in inside an embedded WebView (`403 disallowed_useragent`),
so the app does it itself ([googleSignIn.ts](googleSignIn.ts)): the game's
"Google" button asks the app, the app opens Google in the phone's browser
sheet (expo-auth-session, code flow + PKCE), and hands the Google ID token to
the page, which signs Firebase in with it (`www/auth.js`). The account save
then works exactly as on the web. Facebook is hidden in the app for now.

**Expo Go:** not possible. Google sends the player back to the app by its
bundle id (`com.jellydrift.app:/oauthredirect`), and Expo Go is a different app.
There the button says "Google sign-in is not ready in this app yet" and guest
play goes on. Use a development build (`eas build --profile development`) or a
store build.

**To switch it on** (Google Cloud console of the Firebase project, APIs &
Services → Credentials → Create credentials → OAuth client ID):

1. **iOS** client: bundle ID `com.jellydrift.app`. Paste its client ID into
   `app.json` → `expo.extra.googleSignIn.iosClientId`.
2. **Android** client: package `com.jellydrift.app`, SHA-1 of the signing key
   (`npx eas-cli@latest credentials` shows it after the first EAS Android
   build). In the client's Advanced settings, turn on **Custom URI scheme**.
   Paste its client ID into `androidClientId`.
3. They must be in the same Google Cloud project as Firebase (Firebase accepts
   ID tokens from that project's clients). Google must already be switched on
   under Firebase → Authentication → Sign-in method (it is, for the web game).
4. Rebuild the app (client IDs and the URL scheme are baked into the build).

## Store builds (EAS)

`eas.json` has three profiles: `development`, `preview` (internal; Android APK)
and `production`. Nothing has been built yet. You will need:

- an Expo account (free): `npx eas-cli@latest login`
- an Apple Developer account ($99 a year) for iPhone builds and the App Store
- a Google Play developer account ($25 once) for the Play Store

Then e.g. `npx eas-cli@latest build --profile preview --platform ios`.
