import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import { useRouter, type ErrorBoundaryProps } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { ProfileGate } from '@/context/social-context';
import { LiveChat } from '@/components/social/messages';
import { ui } from '@/components/social/ui';
export default function ChatRoute() {
  useTranslation(); return <ProfileGate><LiveChat /></ProfileGate>; }
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useTranslation();
  const router = useRouter();
  return <View style={[ui.center, { padding: 28, gap: 18 }]}><Text style={ui.title}>{i18n.t("extra.conversationUnavailable")}</Text><Text style={[ui.muted, { textAlign: 'center' }]}>{i18n.t("extra.weCouldnTOpenThisConversationCheck")}</Text><Pressable onPress={() => void retry()} style={ui.button}><Text style={ui.buttonText}>{i18n.t("common.retry")}</Text></Pressable><Pressable onPress={() => router.replace('/(tabs)/messages')} style={{ padding: 12 }}><Text style={ui.link}>{i18n.t("messages.back")}</Text></Pressable></View>;
}
