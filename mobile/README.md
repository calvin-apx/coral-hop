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

## Sign-in

Google (and Facebook) refuse sign-in inside an embedded WebView
(`403 disallowed_useragent`), and the Capacitor Firebase plugin the iOS/Android
apps use is not available here. So the app never opens the sign-in pages in its
view: guest play works, sign-in does not. Fix to come: sign in natively
(expo-auth-session or the system browser) and hand the account to the game.

## Store builds (EAS)

`eas.json` has three profiles: `development`, `preview` (internal; Android APK)
and `production`. Nothing has been built yet. You will need:

- an Expo account (free): `npx eas-cli@latest login`
- an Apple Developer account ($99 a year) for iPhone builds and the App Store
- a Google Play developer account ($25 once) for the Play Store

Then e.g. `npx eas-cli@latest build --profile preview --platform ios`.
