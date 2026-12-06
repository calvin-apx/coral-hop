/* Jelly Drift for phones: the web game (www/, served by the Cloudflare
 * worker) shown full screen in a WebView. The game itself is not changed here.
 *
 * - Portrait only, no status bar, no bounce / zoom / pull-to-refresh.
 * - JavaScript and DOM storage on, so pearls and pets (localStorage) persist.
 * - Videos play without a tap (they are muted, inline).
 * - A plain pastel loading view, and an "offline — tap to retry" view.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { signInWithGoogle } from './googleSignIn';

const GAME_URL = 'https://jelly-drift.jelly-drift.workers.dev';
const REEF = '#bfe9f7'; // the game's own pastel reef blue (www/index.html)
const INK = '#0d4c6b';
// react-native-webview's typings default its props generic to undefined, which
// makes every prop 'never' under current TypeScript: pin it to no extra props.
const Web = WebView<object>;
type Web = WebView<object>;

// Tells the game it runs in this app, before its scripts start: www/auth.js
// then asks the app to sign in (googleSignIn.ts) instead of opening a pop-up.
const APP_MARKER = `window.JellyDriftApp = ${JSON.stringify({ app: 'expo', platform: Platform.OS, signIn: ['google.com'] })}; true;`;

// Sign-in pages. In a WebView a sign-in pop-up would load these over the game,
// and Google refuses embedded WebViews (403 disallowed_useragent), so the
// player would be stuck on an error page. They are never opened in the view.
const SIGN_IN = /^https:\/\/([a-z0-9-]+\.)*(accounts\.google\.com|google\.com\/o\/oauth2|facebook\.com|appleid\.apple\.com)|\/__\/auth\/handler/i;

/** May the game's own view go to this address? Other sites open in the phone's browser. */
function stayInGame(req: { url: string; isTopFrame?: boolean }): boolean {
  const url = req.url;
  if (req.isTopFrame === false) return true; // frames inside the game (Firebase's own)
  if (url.startsWith(GAME_URL) || url.startsWith('about:') || url.startsWith('blob:') || url.startsWith('data:')) return true;
  if (!SIGN_IN.test(url) && /^https?:/i.test(url)) Linking.openURL(url).catch(() => {});
  return false;
}

export default function App() {
  const web = useRef<Web>(null);
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);
  const [attempt, setAttempt] = useState(0); // bumping it remounts the WebView
  const canGoBack = useRef(false);

  // app.json says portrait, but Expo Go ignores that: lock it here too.
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);

  // Android back button: go back inside the game if it can, else leave the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack.current) { web.current?.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);

  // The game asks to sign in: do it natively and hand the answer back to the page.
  const signingIn = useRef(false);
  const onMessage = useCallback(async (e: WebViewMessageEvent) => {
    if (!e.nativeEvent.url.startsWith(GAME_URL)) return; // only the game itself may ask
    let m: { type?: string; provider?: string; id?: number };
    try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.type !== 'jd-sign-in' || typeof m.id !== 'number') return;
    const answer = m.provider !== 'google.com' ? { error: 'not-set-up' }
      : signingIn.current ? { error: 'busy' }
      : await (async () => { signingIn.current = true; try { return await signInWithGoogle(); } finally { signingIn.current = false; } })();
    const reply = JSON.stringify({ id: m.id, ...answer });
    web.current?.injectJavaScript(`window.JellyAuth && window.JellyAuth.appResult(${reply}); true;`);
  }, []);

  const retry = useCallback(() => {
    setOffline(false);
    setLoaded(false);
    setAttempt((n) => n + 1);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar hidden style="dark" />
      <View style={styles.root}>
        {!offline && (
          <Web
            key={attempt}
            ref={web}
            source={{ uri: GAME_URL }}
            style={styles.web}
            containerStyle={styles.web}
            originWhitelist={['https://*', 'about:*', 'blob:*', 'data:*']}
            injectedJavaScriptBeforeContentLoaded={APP_MARKER}
            onMessage={onMessage}
            onShouldStartLoadWithRequest={stayInGame}
            onOpenWindow={(e) => stayInGame({ url: e.nativeEvent.targetUrl })}
            javaScriptEnabled
            domStorageEnabled
            cacheEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            // media without a tap
            mediaPlaybackRequiresUserAction={false}
            allowsInlineMediaPlayback
            allowsAirPlayForMediaPlayback={false}
            // no bounce, zoom, pull-to-refresh or swipe navigation
            bounces={false}
            overScrollMode="never"
            pullToRefreshEnabled={false}
            allowsBackForwardNavigationGestures={false}
            setBuiltInZoomControls={false}
            setDisplayZoomControls={false}
            scalesPageToFit={false}
            textZoom={100}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            allowsLinkPreview={false}
            setSupportMultipleWindows={false}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            hideKeyboardAccessoryView
            keyboardDisplayRequiresUserAction={false}
            webviewDebuggingEnabled={__DEV__}
            onLoadEnd={() => setLoaded(true)}
            onNavigationStateChange={(s) => { canGoBack.current = s.canGoBack; }}
            onError={() => setOffline(true)}
            onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500 && !loaded) setOffline(true); }}
            // the phone closed the page to save memory: load it again
            onContentProcessDidTerminate={() => web.current?.reload()}
            onRenderProcessGone={() => retry()}
          />
        )}

        {!loaded && !offline && (
          <View style={styles.cover} pointerEvents="none">
            <Text style={styles.title}>Jelly Drift</Text>
            <Text style={styles.note}>Loading…</Text>
          </View>
        )}

        {offline && (
          <Pressable style={styles.cover} onPress={retry} accessibilityRole="button">
            <SafeAreaView style={styles.center}>
              <Text style={styles.title}>You're offline</Text>
              <Text style={styles.note}>Tap to retry</Text>
            </SafeAreaView>
          </Pressable>
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: REEF },
  web: { flex: 1, backgroundColor: REEF },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: REEF, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { color: INK, fontSize: 28, fontWeight: '700', marginBottom: 8 },
  note: { color: INK, fontSize: 17, opacity: 0.7, fontFamily: Platform.select({ ios: 'System', default: undefined }) },
});
