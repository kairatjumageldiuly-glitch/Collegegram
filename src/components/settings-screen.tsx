import { StatusBar } from 'expo-status-bar';
import * as Sentry from '@sentry/react-native';
import { errorMessage } from '@/lib/social';
import { openLegalDocument } from '@/lib/legal-links';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n, { languages, selectLanguage } from '@/locales';
import { Alert, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedIcon, type IconName } from './feed-icon';
import { SentryTestScreen } from './sentry-test-screen';

const ink = '#080E3B';
type SettingsProps = {
  onClose: () => void;
  onEdit: () => void;
  onSaved: () => void;
  onDelete?: () => Promise<unknown>;
  onSignOut: () => Promise<void>;
  accountName: string;
  preview?: boolean;
};
type Row = { label: string; icon: IconName; action: () => void; detail?: string };

export function SettingsScreen({ onClose, onEdit, onSaved, onDelete, onSignOut, accountName, preview = false }: SettingsProps) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions(); const insets = useSafeAreaInsets();
  const s = width / 390; const v = (height - insets.top - insets.bottom) / 810;
  const [signingOut, setSigningOut] = useState(false);
  const [showSentryTest, setShowSentryTest] = useState(false);
  const [deleting, setDeleting] = useState(false); const deleteBusy = useRef(false);
  const confirmDeletion = () => {
    if (preview || !onDelete) { Alert.alert(t('settings.previewAccount'), t('settings.previewDelete')); return; }
    Alert.alert(t('settings.deleteTitle'), t('settings.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('settings.deleteAccount'), style: 'destructive', onPress: async () => {
        if (deleteBusy.current) return; deleteBusy.current = true; setDeleting(true);
        try { await onDelete(); } catch (error) { Alert.alert(t('settings.deleteError'), errorMessage(error)); }
        finally { deleteBusy.current = false; setDeleting(false); }
      } },
    ]);
  };
  const unavailable = (title: string, message: string) => () => Alert.alert(title, message);
  const account: Row[] = [
    { label: t('settings.editProfile'), icon: 'profile', action: onEdit },
    { label: t('settings.account'), icon: 'settings', action: unavailable(t('settings.account'), t('settings.signedInAs', { name: accountName })) },
    { label: t('settings.notifications'), icon: 'bell', action: unavailable(t('settings.notifications'), t('settings.notificationsUnavailable')) },
    { label: t('settings.privacy'), icon: 'lock', action: unavailable(t('settings.privacy'), t('settings.privacyUnavailable')) },
    { label: t('settings.blocked'), icon: 'blocked', action: unavailable(t('settings.blocked'), t('settings.blockedUnavailable')) },
    { label: t('settings.saved'), icon: 'bookmark', action: onSaved },
  ];
  const support: Row[] = [
    { label: t('settings.help'), icon: 'help', action: unavailable(t('settings.help'), t('settings.supportUnavailable')) },
    { label: t('settings.report'), icon: 'support', action: Sentry.showFeedbackForm },
    { label: t('settings.privacyPolicy'), icon: 'document', action: () => { void openLegalDocument('Privacy Policy'); } },
    { label: t('settings.terms'), icon: 'document', action: () => { void openLegalDocument('Terms of Service'); } },
    { label: t('settings.about'), icon: 'info', detail: t('settings.version'), action: unavailable('Collegegram', t('settings.version')) },
  ];
  const group = (rows: Row[]) => <View style={[styles.card, { borderRadius: 14 * s }]}>{rows.map((row, index) => <Pressable key={row.label} accessibilityRole="button" accessibilityLabel={row.detail ? `${row.label}, ${row.detail}` : row.label} onPress={row.action} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', minHeight: Math.max(44, 40.5 * v), backgroundColor: pressed ? '#F0F5FF' : 'transparent' })}>
    <View style={{ width: 64 * s, alignItems: 'center' }}><FeedIcon name={row.icon} size={21 * s} color={ink} /></View>
    <View style={{ flex: 1, minHeight: Math.max(44, 40.5 * v), flexDirection: 'row', alignItems: 'center', paddingRight: 17 * s, borderBottomWidth: index < rows.length - 1 ? StyleSheet.hairlineWidth : 0, borderBottomColor: '#E3E9F3', gap: 8 * s }}>
      <Text style={{ flex: 1, color: ink, fontSize: 14.5 * s, letterSpacing: -0.35 * s }}>{row.label}</Text>
      {row.detail ? <Text style={{ color: '#7B89AD', fontSize: 13.5 * s, letterSpacing: -0.4 * s }}>{row.detail}</Text> : <FeedIcon name="chevron-right" size={14 * s} color="#7B89AD" />}
    </View>
  </Pressable>)}</View>;
  if (showSentryTest) return <SentryTestScreen onClose={() => setShowSentryTest(false)} />;
  return <View style={[styles.screen, { paddingTop: insets.top }]}>
    <StatusBar style="dark" />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14 * s, paddingBottom: insets.bottom + 100 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={t("settings.back")} onPress={onClose} style={{ minHeight: 44, alignSelf: 'flex-start', paddingHorizontal: 8 * s, justifyContent: 'center' }}><FeedIcon name="back" size={24 * s} color={ink} /></Pressable>
      <Text accessibilityRole="header" style={{ color: ink, fontSize: 34 * s, lineHeight: 43 * s, fontWeight: '700', letterSpacing: -1.2 * s, marginHorizontal: 8 * s, marginBottom: 11 * v }}>{t('settings.title')}</Text>
      <Text accessibilityRole="header" style={[styles.section, { fontSize: 16 * s, marginHorizontal: 8 * s, marginBottom: 9 * v }]}>{t('settings.account')}</Text>
      {group(account)}
      <Pressable accessibilityRole="button" accessibilityLabel={t("settings.shareFeedback")} accessibilityHint={t("settings.feedback")} onPress={Sentry.showFeedbackForm} style={({ pressed }) => [styles.feedbackCard, { marginTop: 18 * v, padding: 18 * s, gap: 14 * s, opacity: pressed ? 0.75 : 1 }]}>
        <View style={styles.feedbackIcon}><FeedIcon name="comment" size={25} color="#007AFF" /></View>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={{ color: ink, fontSize: 17 * s, fontWeight: '700', letterSpacing: -0.4 }}>{t('settings.feedback')}</Text>
          <Text style={{ color: '#526A90', fontSize: 13 * s, lineHeight: 19 * s }}>{t('settings.feedbackBody')}</Text>
          <Text style={{ color: '#007AFF', fontSize: 14 * s, fontWeight: '600', marginTop: 5 }}>{t('settings.shareFeedback')}</Text>
        </View>
      </Pressable>
      <Text accessibilityRole="header" style={[styles.section, { fontSize: 16 * s, marginHorizontal: 8 * s, marginTop: 17 * v, marginBottom: 8 * v }]}>{t('settings.supportLegal')}</Text>
      {group(support)}
      <Text accessibilityRole="header" style={[styles.section, { fontSize: 16 * s, marginHorizontal: 8 * s, marginTop: 17 * v, marginBottom: 8 * v }]}>{t('language.title')}</Text>
      <View style={[styles.card, { borderRadius: 14 * s, padding: 8, gap: 4 }]}>{languages.map(language => <Pressable key={language} accessibilityRole="button" accessibilityState={{ selected: i18n.resolvedLanguage === language }} onPress={() => { void selectLanguage(language); }} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center', backgroundColor: i18n.resolvedLanguage === language ? '#E6F0FF' : 'transparent' }}><Text style={{ color: ink, fontSize: 15 * s, fontWeight: i18n.resolvedLanguage === language ? '700' : '400' }}>{t(language === 'en' ? 'language.english' : language === 'kk' ? 'language.kazakh' : 'language.russian')}</Text></Pressable>)}</View>
      <Text accessibilityRole="header" style={[styles.section, { fontSize: 16 * s, marginHorizontal: 8 * s, marginTop: 17 * v, marginBottom: 8 * v }]}>{t('settings.diagnostics')}</Text>
      {group([{ label: t('settings.sentryTest'), icon: 'info', action: () => setShowSentryTest(true) }])}
      <Pressable accessibilityRole="button" disabled={signingOut || deleting} onPress={async () => {
        if (preview) { Alert.alert(t('settings.previewAccount'), t('settings.previewSignOut')); return; }
        setSigningOut(true); try { await onSignOut(); } catch { Alert.alert(t('settings.signOutError'), t('common.retry')); } finally { setSigningOut(false); }
      }} style={({ pressed }) => [styles.action, { height: Math.max(44, 46 * v), marginTop: 16 * v, borderRadius: 16 * s, backgroundColor: '#E6F0FF', opacity: pressed || signingOut ? 0.6 : 1, gap: 17 * s }]}><FeedIcon name="sign-out" size={24 * s} color="#007AFF" /><Text style={{ color: '#007AFF', fontSize: 16 * s, fontWeight: '500', letterSpacing: -0.4 * s }}>{signingOut ? t('settings.signingOut') : t('settings.signOut')}</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={deleting || signingOut} accessibilityState={{ disabled: deleting || signingOut, busy: deleting }} onPress={confirmDeletion} style={({ pressed }) => [styles.action, { height: Math.max(44, 44 * v), marginTop: 8 * v, borderRadius: 16 * s, backgroundColor: '#FDEAEF', opacity: pressed || deleting ? 0.6 : 1, gap: 18 * s }]}><FeedIcon name="trash" size={24 * s} color="#FF0000" /><Text style={{ color: '#FF0000', fontSize: 16 * s, fontWeight: '500', letterSpacing: -0.4 * s }}>{deleting ? t('settings.deleting') : t('settings.deleteAccount')}</Text></Pressable>
    </ScrollView>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FCFDFE' },
  section: { color: ink, fontWeight: '600', letterSpacing: -0.45 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderColor: '#E0E8F5', backgroundColor: '#FFFFFF80', overflow: 'hidden' },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  feedbackCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#EDF4FF', borderWidth: StyleSheet.hairlineWidth, borderColor: '#D3E3FC', borderRadius: 20 },
  feedbackIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
