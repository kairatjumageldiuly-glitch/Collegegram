import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import * as Sentry from '@sentry/react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedIcon } from './feed-icon';

type Scenario = 'feed_timeout' | 'upload_rejected' | 'invalid_response' | 'message_retry' | 'log_levels';
const scenarios = (): { id: Scenario; title: string; description: string; badge: string }[] => [
  { id: 'feed_timeout', title: i18n.t('sentry.scenario1Title'), description: i18n.t('sentry.scenario1Description'), badge: i18n.t('sentry.scenario1Badge') },
  { id: 'upload_rejected', title: i18n.t('sentry.scenario2Title'), description: i18n.t('sentry.scenario2Description'), badge: i18n.t('sentry.scenario2Badge') },
  { id: 'invalid_response', title: i18n.t('sentry.scenario3Title'), description: i18n.t('sentry.scenario3Description'), badge: i18n.t('sentry.scenario3Badge') },
  { id: 'message_retry', title: i18n.t('sentry.scenario4Title'), description: i18n.t('sentry.scenario4Description'), badge: i18n.t('sentry.scenario4Badge') },
  { id: 'log_levels', title: i18n.t('sentry.scenario5Title'), description: i18n.t('sentry.scenario5Description'), badge: i18n.t('sentry.scenario5Badge') },
];

function simulateFailure(scenario: Scenario): never {
  if (scenario === 'invalid_response') JSON.parse('{"posts":');
  const error = new Error(scenario === 'upload_rejected'
    ? '[Sentry test] Photo upload rejected: file exceeds 10 MB limit'
    : '[Sentry test] Feed request timed out after 8000 ms');
  error.name = scenario === 'upload_rejected' ? 'UploadTooLargeError' : 'FeedTimeoutError';
  throw error;
}

export function SentryTestScreen({ onClose }: { onClose: () => void }) {
  useTranslation();
  const insets = useSafeAreaInsets();
  const busy = useRef(false);
  const mounted = useRef(true);
  const [running, setRunning] = useState<Scenario | null>(null);
  const [result, setResult] = useState(i18n.t("extra.chooseAScenarioToGenerateTestEvents"));
  useEffect(() => {
    mounted.current = true;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { onClose(); return true; });
    return () => { mounted.current = false; subscription.remove(); };
  }, [onClose]);

  async function run(scenario: Scenario) {
    if (busy.current) return;
    busy.current = true;
    setRunning(scenario);
    setResult(i18n.t("extra.generatingTestEvents"));
    const runId = `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const attributes = { test_run_id: runId, scenario, source: 'sentry_test', synthetic: true, platform: Platform.OS };
    let eventId: string | undefined;
    try {
      const client = Sentry.getClient();
      if (!client || client.getOptions().enabled === false || !client.getOptions().enableLogs) {
        setResult(i18n.t('sentry.logsDisabled'));
        return;
      }
      Sentry.withScope(scope => {
        scope.setTags({ source: 'sentry_test', scenario, test_run_id: runId, synthetic: 'true' });
        scope.setContext('simulation', attributes);
        scope.addBreadcrumb({ category: 'sentry_test', message: 'Test scenario selected', level: 'info', data: attributes });
        if (scenario === 'message_retry') {
          Sentry.logger.warn('[Sentry test] Message delivery failed; retry scheduled', { ...attributes, attempt: 1, reason: 'connection_reset', retry_delay_ms: 1000 });
          Sentry.logger.info('[Sentry test] Message delivered after retry', { ...attributes, attempt: 2, duration_ms: 1250, recovered: true });
        } else if (scenario === 'log_levels') {
          Sentry.logger.trace('[Sentry test] Feed cache lookup started', attributes);
          Sentry.logger.debug('[Sentry test] Feed cache miss', { ...attributes, cache_key: 'demo_feed' });
          Sentry.logger.info('[Sentry test] Feed loaded', { ...attributes, post_count: 12 });
          Sentry.logger.warn('[Sentry test] Feed request rate limited', { ...attributes, status_code: 429 });
          Sentry.logger.error('[Sentry test] Feed refresh failed', { ...attributes, status_code: 503 });
          Sentry.logger.fatal('[Sentry test] Feed service unavailable', { ...attributes, retry_count: 3 });
        } else {
          const details = scenario === 'upload_rejected'
            ? { operation: 'photo_upload', status_code: 413, file_size_mb: 15, max_size_mb: 10 }
            : scenario === 'invalid_response'
              ? { operation: 'feed_parse', status_code: 200 }
              : { operation: 'feed_fetch', timeout_ms: 8000, retry_count: 2 };
          scope.setContext('operation', details);
          try { simulateFailure(scenario); } catch (error) {
            eventId = Sentry.captureException(error);
            const logAttributes = { ...attributes, ...details, event_id: eventId };
            if (scenario === 'upload_rejected') {
              Sentry.logger.warn('[Sentry test] Photo upload rejected', logAttributes);
            } else {
              Sentry.logger.error('[Sentry test] Feed operation failed', logAttributes);
            }
          }
        }
      });
      const flushed = await client.flush(5000);
      if (mounted.current) setResult((flushed ? i18n.t('extra.queueFlushedCheckSentryForDelivery') : i18n.t('extra.eventsQueuedFlushTimedOutDeliveryMay'))+'\n\n'+i18n.t('sentry.runId',{id:runId})+(eventId ? '\n'+i18n.t('sentry.errorEvent',{id:eventId}) : ''));
    } catch {
      if (mounted.current) setResult(i18n.t('sentry.finishError')+'\n\n'+i18n.t('sentry.runId',{id:runId}));
    } finally {
      busy.current = false;
      if (mounted.current) setRunning(null);
    }
  }

  return <View style={[styles.screen, { paddingTop: insets.top }]}>
    <StatusBar style="dark" />
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("sentry.back")} onPress={onClose} style={styles.back}><FeedIcon name="back" size={24} color="#080E3B" /></Pressable>
      <Text accessibilityRole="header" style={styles.title}>{i18n.t("sentry.title")}</Text>
      <Text style={styles.subtitle}>{i18n.t("sentry.intro")}</Text>
      <View style={styles.guide}>
        <Text style={styles.guideTitle}>{i18n.t("sentry.find")}</Text>
        <Text style={styles.body}>{i18n.t('sentry.projectHelp')}</Text>
      </View>
      {scenarios().map(scenario => <Pressable key={scenario.id} accessibilityRole="button" accessibilityLabel={scenario.title} accessibilityState={{ disabled: running !== null, busy: running === scenario.id }} disabled={running !== null} onPress={() => { void run(scenario.id); }} style={({ pressed }) => [styles.card, { opacity: pressed || (running !== null && running !== scenario.id) ? 0.55 : 1 }]}>
        <Text style={styles.badge}>{scenario.badge}</Text>
        <Text style={styles.cardTitle}>{scenario.title}</Text>
        <Text style={styles.body}>{scenario.description}</Text>
        <Text style={styles.action}>{running === scenario.id ? i18n.t('sentry.sending') : i18n.t("sentry.run")}</Text>
      </Pressable>)}
      <View style={styles.guide}>
        <Text style={styles.guideTitle}>{i18n.t("sentry.latest")}</Text>
        <Text selectable accessibilityLiveRegion="polite" style={styles.body}>{result}</Text>
      </View>
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FCFDFE' },
  content: { paddingHorizontal: 22, gap: 14 },
  back: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  title: { fontSize: 34, fontWeight: '700', letterSpacing: -1.2, color: '#080E3B' },
  subtitle: { color: '#63718C', fontSize: 15, lineHeight: 22 },
  guide: { backgroundColor: '#EAF2FF', borderRadius: 16, padding: 16, gap: 8 },
  guideTitle: { fontWeight: '600', fontSize: 15, color: '#080E3B' },
  body: { fontSize: 14, lineHeight: 21, color: '#52617D' },
  card: { padding: 18, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: '#DCE5F2', backgroundColor: '#FFFFFF', gap: 8 },
  badge: { color: '#68769A', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  cardTitle: { color: '#080E3B', fontSize: 18, fontWeight: '600' },
  action: { color: '#007AFF', fontSize: 15, fontWeight: '600', marginTop: 4 },
});
