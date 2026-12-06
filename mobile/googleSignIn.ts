/* Google sign-in outside the WebView, for the game's "Sign in with Google".
 *
 * Google refuses its sign-in page inside embedded WebViews, so the app opens it
 * in the phone's own browser (an in-app Safari / Chrome sheet, via
 * expo-auth-session + expo-web-browser), with the code flow and PKCE, swaps the
 * code for tokens, and hands the Google ID token to the game page, which signs
 * Firebase in with it (www/auth.js).
 *
 * Needs Google OAuth client IDs in app.json, expo.extra.googleSignIn
 * ({ iosClientId, androidClientId }), from the Firebase project's Google Cloud
 * project. It runs only in a build of this app (development or store build):
 * Google sends the player back to the app by its bundle id / package name
 * (com.jellydrift.app:/oauthredirect), which Expo Go doesn't have.
 */
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Application from 'expo-application';
import { AuthRequest, ResponseType, exchangeCodeAsync } from 'expo-auth-session';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

export type SignInAnswer =
  | { idToken: string; accessToken: string | null }
  | { cancelled: true }
  | { error: string };

function clientId(): string {
  const ids = (Constants.expoConfig?.extra?.googleSignIn ?? {}) as { iosClientId?: string; androidClientId?: string };
  return (Platform.OS === 'ios' ? ids.iosClientId : Platform.OS === 'android' ? ids.androidClientId : '') || '';
}

/** Can this copy of the app sign in with Google? (Not in Expo Go, not without client IDs.) */
export function googleReady(): boolean {
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient && !!clientId();
}

export async function signInWithGoogle(): Promise<SignInAnswer> {
  if (!googleReady()) return { error: 'not-set-up' };
  const id = clientId();
  const redirectUri = `${Application.applicationId}:/oauthredirect`;
  try {
    const request = new AuthRequest({
      clientId: id,
      redirectUri,
      responseType: ResponseType.Code,
      usePKCE: true,
      scopes: ['openid', 'profile', 'email'],
      extraParams: { prompt: 'select_account' },
    });
    const result = await request.promptAsync(discovery);
    if (result.type === 'cancel' || result.type === 'dismiss') return { cancelled: true };
    if (result.type !== 'success' || !result.params.code) {
      return { error: result.type === 'error' ? (result.error?.code ?? 'google-error') : result.type };
    }
    const tokens = await exchangeCodeAsync(
      { clientId: id, redirectUri, code: result.params.code, extraParams: { code_verifier: request.codeVerifier ?? '' } },
      discovery,
    );
    if (!tokens.idToken) return { error: 'no-id-token' };
    return { idToken: tokens.idToken, accessToken: tokens.accessToken ?? null };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
