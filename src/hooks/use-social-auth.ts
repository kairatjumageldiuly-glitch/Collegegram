import i18n from '@/locales';
import { useAuth, useSSO } from '@clerk/expo';
import { makeRedirectUri } from 'expo-auth-session';
import { useRef, useState } from 'react';
import { Alert } from 'react-native';
import { authErrorMessage } from '@/lib/auth-errors';

export type AuthProvider = 'Google' | 'Apple';

export function useSocialAuth() {
  const { isLoaded } = useAuth();
  const { startSSOFlow } = useSSO();
  const inFlight = useRef(false);
  const [pendingProvider, setPendingProvider] = useState<AuthProvider | null>(null);

  async function signIn(provider: AuthProvider) {
    if (!isLoaded || inFlight.current) return;
    inFlight.current = true;
    setPendingProvider(provider);
    try {
      const result = await startSSOFlow({
        strategy: provider === 'Google' ? 'oauth_google' : 'oauth_apple',
        redirectUrl: makeRedirectUri({ scheme: 'collegegram', path: 'sso-callback' }),
      });
      // A dismissed browser is an intentional cancellation, not a failed login.
      if (result.authSessionResult?.type === 'cancel' || result.authSessionResult?.type === 'dismiss') return;
      if (result.createdSessionId && result.setActive) {
        await result.setActive({ session: result.createdSessionId });
        // Root route guards transition only after Clerk confirms the active session.
      } else if (result.signUp?.status === 'missing_requirements') {
        Alert.alert(i18n.t("auth.moreInfo"), i18n.t("auth.moreInfoBody"));
      } else {
        Alert.alert(i18n.t("auth.signInIncomplete"), i18n.t("auth.signInIncompleteBody"));
      }
    } catch (error) {
      const message = authErrorMessage(error);
      if (message) Alert.alert(i18n.t("auth.unable"), message);
    } finally {
      inFlight.current = false;
      setPendingProvider(null);
    }
  }

  return { signIn, pendingProvider, isReady: isLoaded };
}
