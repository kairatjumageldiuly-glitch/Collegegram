import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import { useAuth, useClerk, useUser } from '@clerk/expo';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { api, errorMessage, type SocialProfile } from '@/lib/social';
import { ui } from '@/components/social/ui';

const ProfileContext = createContext<SocialProfile | null>(null);
export function useProfile() {
  const profile = useContext(ProfileContext);
  if (!profile) throw new Error('A completed profile is required.');
  return profile;
}
export function ProfileGate({ children }: { children: ReactNode }) {
  useTranslation();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useClerk();
  const deletion = useQuery(api.accounts.status, isAuthenticated ? {} : 'skip');
  const me = useQuery(api.profiles.me, isAuthenticated ? {} : 'skip');
  if (isLoading || (isAuthenticated && me === undefined)) return <View style={ui.center}><ActivityIndicator color="#087EFF" /><Text style={ui.muted}>{i18n.t("extra.loadingYourProfile")}</Text></View>;
  if (!isAuthenticated) return <View style={ui.center}><Text style={ui.title}>{i18n.t("extra.connectingYourAccount")}</Text><Text style={ui.muted}>{i18n.t("extra.unableToAuthenticateWithConvexCheckYour")}</Text><Pressable style={ui.button} onPress={() => void signOut()}><Text style={ui.buttonText}>{i18n.t("extra.backToSignIn")}</Text></Pressable></View>;
  if (deletion) return <DeletionProgress state={deletion.state} error={deletion.error} />;
  if (deletion === undefined) return <View style={ui.center}><ActivityIndicator color="#087EFF" /></View>;
  if (!me) return <Onboarding />;
  return <ProfileContext.Provider value={me}>{children}</ProfileContext.Provider>;
}
function Onboarding() {
  useTranslation();
  const { user } = useUser(); const { signOut } = useClerk(); const create = useMutation(api.profiles.create);
  const [username, setUsername] = useState(user?.username ?? '');
  const [name, setName] = useState(user?.fullName ?? ''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit() {
    if (busy) return; setBusy(true); setError('');
    try { await create({ username, name }); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><View style={ui.center}><Text style={ui.title}>{i18n.t("extra.makeYourselfAtHome")}</Text><Text style={ui.muted}>{i18n.t("extra.chooseAUniqueUsernameSoFriendsCan")}</Text><TextInput accessibilityLabel={i18n.t("profile.username")} placeholder={i18n.t("profile.username")} autoCapitalize="none" autoCorrect={false} maxLength={30} value={username} onChangeText={setUsername} style={[ui.input, { width: '100%' }]} /><TextInput accessibilityLabel={i18n.t("extra.displayName")} placeholder={i18n.t("extra.displayName")} maxLength={60} value={name} onChangeText={setName} style={[ui.input, { width: '100%' }]} />{!!error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}<Pressable disabled={busy || !username.trim() || !name.trim()} style={[ui.button, (busy || !username.trim() || !name.trim()) && ui.disabled]} onPress={() => void submit()}><Text style={ui.buttonText}>{busy ? i18n.t("extra.creatingProfile") : i18n.t("common.continue")}</Text></Pressable><Pressable disabled={busy} onPress={() => void signOut()}><Text style={ui.link}>{i18n.t("extra.signOut")}</Text></Pressable></View></KeyboardAvoidingView>;
}
// Match ConvexProviderWithClerk's integration/template selection for HTTP media.
export function useBackendToken() {
  const { getToken, sessionClaims } = useAuth();
  return () => getToken(sessionClaims?.aud === 'convex' ? {} : { template: 'convex' });
}

function DeletionProgress({ state, error }: { state: 'pending' | 'cleanup' | 'complete' | 'failed'; error?: string }) {
  useTranslation();
  const { signOut } = useClerk(); const retry = useMutation(api.accounts.requestDeletion); const [busy, setBusy] = useState(false); const [failure, setFailure] = useState('');
  useEffect(() => { if (state === 'cleanup' || state === 'complete') void signOut().catch(() => setFailure(i18n.t("extra.pleaseTapSignOutToFinish"))); }, [state, signOut]);
  return <View style={ui.center}>
    {state === 'pending' && <ActivityIndicator color="#087EFF" />}
    <Text style={ui.title}>{state === 'failed' ? i18n.t("extra.deletionNeedsAttention") : state === 'pending' ? i18n.t("extra.deletingYourAccount") : i18n.t("extra.accountDeleted")}</Text>
    <Text style={[ui.muted, { textAlign: 'center' }]}>{error ?? (state === 'pending' ? i18n.t("extra.yourDeletionRequestIsSavedYouCan") : i18n.t("extra.yourSignInAccountHasBeenDeleted"))}</Text>
    {!!failure && <Text accessibilityRole="alert" style={ui.error}>{failure}</Text>}
    {state === 'failed' && <Pressable accessibilityRole="button" disabled={busy} style={ui.button} onPress={async () => { setBusy(true); setFailure(''); try { await retry({}); } catch (e) { setFailure(errorMessage(e)); } finally { setBusy(false); } }}><Text style={ui.buttonText}>{busy ? 'Retrying…' : i18n.t("extra.retryDeletion")}</Text></Pressable>}
    <Pressable accessibilityRole="button" style={ui.button} onPress={() => void signOut().catch(() => setFailure(i18n.t("extra.unableToSignOutPleaseTryAgain")))}><Text style={ui.buttonText}>{i18n.t("extra.signOut")}</Text></Pressable>
  </View>;
}
