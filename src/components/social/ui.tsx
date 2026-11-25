import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useConvexConnectionState } from 'convex/react';
import { palette as c } from '@/lib/social';
import { FeedIcon } from '../feed-icon';

export function Header({ title = 'Collegegram', back = false, compose = true }: { title?: string; back?: boolean; compose?: boolean }) {
  useTranslation();
  const router = useRouter();
  return <View style={ui.header}>{back ? <Pressable accessibilityLabel={i18n.t("common.back")} accessibilityRole="button" style={ui.round} onPress={() => router.back()}><FeedIcon name="back" /></Pressable> : <Image source={require('../../../assets/images/logo.png')} contentFit="contain" accessibilityLabel="Collegegram logo" style={{ width: 38, height: 38 }} />}<Text numberOfLines={1} style={[ui.title, { flex: 1 }]}>{title}</Text>{!back && <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("common.searchPeople")} style={ui.round} onPress={() => router.navigate('/explore')}><FeedIcon name="search" /></Pressable>}{compose && <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("common.createPost")} style={[ui.round, { backgroundColor: '#E8F1FF' }]} onPress={() => router.push('/compose')}><FeedIcon name="plus" color={c.blue} /></Pressable>}</View>;
}
export function ConnectionStatus() {
  useTranslation();
  const state = useConvexConnectionState();
  return state.isWebSocketConnected ? null : <Text accessibilityRole="alert" style={ui.connection}>{i18n.t("extra.reconnectingYourChangesWillSyncWhenConnected")}</Text>;
}
export function LoadMore({ status, loadMore }: { status: string; loadMore: (n: number) => void }) {
  useTranslation();
  if (status === 'LoadingFirstPage' || status === 'LoadingMore') return <ActivityIndicator style={{ padding: 24 }} color={c.blue} />;
  return status === 'CanLoadMore' ? <Pressable accessibilityRole="button" onPress={() => loadMore(20)} style={{ padding: 24, alignItems: 'center' }}><Text style={ui.link}>{i18n.t("extra.loadMore")}</Text></Pressable> : null;
}
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background }, center: { flex: 1, backgroundColor: c.background, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 23, fontWeight: '700', color: c.ink, letterSpacing: -0.8 }, text: { fontSize: 15, color: c.ink, lineHeight: 22 }, muted: { fontSize: 14, color: c.muted, lineHeight: 21 },
  round: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F5F9' },
  button: { paddingHorizontal: 22, paddingVertical: 14, borderRadius: 22, backgroundColor: c.blue, alignItems: 'center' }, buttonText: { color: 'white', fontSize: 15, fontWeight: '600' },
  input: { backgroundColor: '#F2F4F8', borderRadius: 16, padding: 16, fontSize: 16, color: c.ink, borderWidth: 1, borderColor: '#E7EAF0' },
  link: { color: c.blue, fontSize: 14, fontWeight: '600' }, error: { color: '#C4324C', fontSize: 14, lineHeight: 21 }, disabled: { opacity: 0.45 },
  connection: { backgroundColor: '#FFF4D9', color: '#7F5C14', padding: 10, textAlign: 'center', fontSize: 12 },
});
