import { MessagesProvider } from '@/context/messages-context';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { tokenCache } from '@clerk/expo/token-cache';
import { Stack } from 'expo-router';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import * as Sentry from '@sentry/react-native';
import i18n, { languageReady } from '@/locales';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { clerkPublishableKey, convexCloudUrl, sentryDsn } from '@/lib/config';

const feedbackLabels = () => ({
  formTitle: i18n.t('feedback.title'),
  messageLabel: i18n.t('feedback.message'),
  messagePlaceholder: i18n.t('feedback.placeholder'),
  submitButtonLabel: i18n.t('feedback.submit'),
  nameLabel: i18n.t('feedback.name'),
  emailLabel: i18n.t('feedback.email'),
  emailPlaceholder: i18n.t('feedback.emailPlaceholder'),
  successMessageText: i18n.t('feedback.success'),
});
const feedback = Sentry.feedbackIntegration({
  colorScheme: 'light',
  ...feedbackLabels(),
  isNameRequired: false,
  isEmailRequired: false,
      styles: {
        container: { backgroundColor: '#FCFDFE' },
        title: { color: '#080E3B', fontWeight: '700' },
        label: { color: '#080E3B' },
        input: { color: '#080E3B', backgroundColor: '#F2F6FC', borderRadius: 12 },
        textArea: { color: '#080E3B', backgroundColor: '#F2F6FC', borderRadius: 12 },
        submitButton: { backgroundColor: '#007AFF', borderRadius: 14, minHeight: 48 },
        submitText: { color: '#FFFFFF', fontWeight: '600' },
        cancelButton: { borderRadius: 14, minHeight: 44 },
        cancelText: { color: '#52617D' },
      },
});
i18n.on('languageChanged', () => Object.assign(feedback.options, feedbackLabels()));
Sentry.init({
  dsn: sentryDsn,
  sendDefaultPii: false,
  enableLogs: true,
  integrations: [feedback],
});

const convex = new ConvexReactClient(convexCloudUrl.toString().replace(/\/$/, ''));

Sentry.logger.info('Collegegram initialized', { platform: Platform.OS });

function AuthenticatedRoutes() {
  const { t } = useTranslation();
  const { isLoaded, isSignedIn, userId } = useAuth();
  if (!isLoaded) {
    return <View style={styles.loading}><ActivityIndicator size="large" color="#1680FF" accessibilityLabel={t("auth.loading")} /></View>;
  }
  return (
    <MessagesProvider key={userId ?? "signed-out"}><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FCFDFE' } }}>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!!isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="story-compose" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="compose" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="post/[id]" />
        <Stack.Screen name="member/[id]" />
        <Stack.Screen name="chat/[id]" />
      </Stack.Protected>
      <Stack.Screen name="sso-callback" />
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="design-preview" />
      </Stack.Protected>
    </Stack></MessagesProvider>
  );
}

function RootLayout() {
  const [languageLoaded, setLanguageLoaded] = useState(false);
  useEffect(() => { void languageReady.then(() => setLanguageLoaded(true)); }, []);
  if (!languageLoaded) return <View style={styles.loading}><ActivityIndicator size="large" color="#1680FF" /></View>;
  return (
    <ClerkProvider publishableKey={clerkPublishableKey} tokenCache={tokenCache}>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <AuthenticatedRoutes />
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCFDFE' },
});

export default Sentry.wrap(RootLayout);
