import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import { Image } from 'expo-image';
import * as Device from 'expo-device';
import * as ImagePicker from 'expo-image-picker';
import { useMutation } from 'convex/react';
import { useRouter } from 'expo-router';
import { useRef, useState, useEffect } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackendToken } from '@/context/social-context';
import { api, errorMessage, type Id } from '@/lib/social';
import { sendUpload, validateMedia } from '@/lib/upload';
import { ui } from './ui';
import { FeedIcon } from '../feed-icon';

export function Composer({ story = false }: { story?: boolean }) {
  useTranslation();
  const router = useRouter(); const insets = useSafeAreaInsets(); const getToken = useBackendToken();
  const begin = useMutation(api.uploads.begin); const cancel = useMutation(api.uploads.cancel); const publish = useMutation(api.posts.publish);
  const publishStory = useMutation(api.stories.publish);
  const [asset, setAsset] = useState<ImagePicker.ImagePickerAsset | null>(null); const [caption, setCaption] = useState('');
  const [phase, setPhase] = useState<'idle' | 'preparing' | 'uploading' | 'publishing'>('idle'); const [progress, setProgress] = useState(0); const [error, setError] = useState(''); const [picking, setPicking] = useState(false);
  const pickerBusy = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const uploadId = useRef<Id<'uploads'> | null>(null); const uploaded = useRef(false); const busy = useRef(false); const controller = useRef<AbortController | null>(null); const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, []);
  function close() {
    if (pickerBusy.current) return;
    if (busy.current) {
      if (phase === 'publishing') { Alert.alert(i18n.t("extra.finishingPublication"), `Keep this screen open while the server confirms your ${story ? 'story' : 'post'}.`); return; }
      Alert.alert(i18n.t("extra.cancelUpload"), story ? i18n.t("extra.yourUnfinishedUploadWillBeDiscarded") : i18n.t("extra.yourUnfinishedUploadAndCaptionWillBe"), [{ text: 'Keep uploading', style: 'cancel' }, { text: 'Cancel upload', style: 'destructive', onPress: () => {
        controller.current?.abort();
        if (uploadId.current) void cancel({ id: uploadId.current }).catch(() => {});
        router.back();
      } }]); return;
    }
    const discard = () => { if (uploadId.current) void cancel({ id: uploadId.current }).catch(() => {}); router.back(); };
    if (asset || caption) Alert.alert(story ? i18n.t("extra.discardStory") : i18n.t("extra.discardPost"), story ? i18n.t("extra.yourSelectedPhotoWillBeDiscarded") : i18n.t("extra.yourSelectedMediaAndCaptionWillBe"), [{ text: 'Keep editing', style: 'cancel' }, { text: i18n.t("common.discard"), style: 'destructive', onPress: discard }]); else discard();
  }
  async function pick(source: 'library' | 'camera' = 'library') {
    if (busy.current || pickerBusy.current) return; pickerBusy.current = true; setPicking(true); setError('');
    try {
      if (source === 'camera') {
        if (Platform.OS === 'ios' && !Device.isDevice) {
          Alert.alert(i18n.t("extra.cameraUnavailable"), i18n.t("extra.useAPhysicalDeviceToTakeA"));
          return;
        }
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(i18n.t("extra.cameraAccessNeeded"), i18n.t("extra.allowCameraAccessToTakeAPhoto"), permission.canAskAgain
            ? [{ text: 'OK' }]
            : [{ text: i18n.t("common.cancel"), style: 'cancel' }, { text: 'Open settings', onPress: () => { void Linking.openSettings().catch(() => setError(i18n.t("extra.openYourDeviceSettingsToAllowCamera"))); } }]);
          return;
        }
      }
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: story ? ['images'] : ['images', 'videos'], allowsMultipleSelection: false, quality: 1, videoMaxDuration: 30 });
      if (result.canceled) return;
      validateMedia(result.assets[0]);
      if (uploadId.current) await cancel({ id: uploadId.current });
      uploadId.current = null; uploaded.current = false; setAsset(result.assets[0]); setProgress(0);
    } catch (e) { setError(e instanceof Error ? e.message : errorMessage(e)); } finally { pickerBusy.current = false; if (mounted.current) setPicking(false); }
  }
  async function submit() {
    if (!asset || busy.current) return; busy.current = true; controller.current = new AbortController(); const signal = controller.current.signal; setError(''); setPhase('preparing');
    try {
      const meta = validateMedia(asset);
      if (!uploadId.current) uploadId.current = await begin({ purpose: story ? 'story' : 'post', kind: meta.kind, width: meta.width, height: meta.height, ...(meta.duration ? { duration: meta.duration } : {}) });
      if (signal.aborted) { if (uploadId.current) void cancel({ id: uploadId.current }).catch(() => {}); return; }
      if (!uploaded.current) {
        const local = await fetch(asset.uri); const raw = await local.blob();
        if (!raw.size || raw.size > meta.max) throw new Error(i18n.t("extra.thisFileIsEmptyOrExceedsThe"));
        const blob = raw.slice(0, raw.size, meta.mime);
        const token = await getToken(); if (!token) throw new Error(i18n.t("extra.sessionExpiredSignInAgain"));
        if (signal.aborted) return; setPhase('uploading');
        await sendUpload(uploadId.current, blob, token, setProgress, signal);
        uploaded.current = true;
      }
      if (signal.aborted) return;
      setPhase('publishing');
      if (story) await publishStory({ uploadId: uploadId.current, caption: '' });
      else await publish({ uploadId: uploadId.current, caption });
      uploadId.current = null; uploaded.current = false; busy.current = false; router.back();
    } catch (e) { if (mounted.current) setError(e instanceof Error && !(e as { data?: unknown }).data ? e.message : errorMessage(e)); }
    finally { busy.current = false; if (mounted.current) setPhase('idle'); }
  }
  return <KeyboardAvoidingView style={[ui.screen, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <View style={ui.header}><Pressable accessibilityRole="button" accessibilityLabel={i18n.t("extra.closeComposer")} disabled={picking} onPress={close} style={ui.round}><FeedIcon name="close" /></Pressable><Text style={[ui.title, { flex: 1 }]}>{story ? i18n.t("extra.newStory") : i18n.t("extra.newPost")}</Text><Pressable disabled={phase !== 'idle' || picking || !asset} style={[ui.button, (!asset || phase !== 'idle') && ui.disabled]} onPress={() => void submit()}><Text style={ui.buttonText}>{i18n.t("extra.publish")}</Text></Pressable></View>
    <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: insets.bottom + 30 }}>
      <Pressable disabled={phase !== 'idle' || picking} onPress={() => void pick()} style={{ backgroundColor: '#EEF3FA', borderRadius: 22, minHeight: 260, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
        {asset?.type !== 'video' && asset ? <Image source={{ uri: asset.uri }} style={{ width: '100%', aspectRatio: 1 }} contentFit="contain" /> : <View style={{ padding: 30, gap: 14, alignItems: 'center' }}><FeedIcon name="camera" size={40} color="#087EFF" /><Text style={ui.text}>{asset ? `Video selected · ${Math.round((asset.duration ?? 0) / 1000)} seconds` : story ? i18n.t("extra.chooseAPhoto") : i18n.t("extra.chooseAPhotoOrVideo")}</Text><Text style={ui.link}>{picking ? 'Opening…' : asset ? i18n.t("extra.changeMedia") : i18n.t("extra.openPhotoLibrary")}</Text></View>}
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("extra.takeAPhoto")} disabled={phase !== 'idle' || picking} onPress={() => void pick('camera')} style={[ui.button, { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 8 }, (phase !== 'idle' || picking) && ui.disabled]}><FeedIcon name="camera" size={20} color="white" /><Text style={ui.buttonText}>{i18n.t("extra.camera")}</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("extra.chooseFromPhotoLibrary")} disabled={phase !== 'idle' || picking} onPress={() => void pick('library')} style={[ui.button, { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 8, backgroundColor: '#E8F1FF' }, (phase !== 'idle' || picking) && ui.disabled]}><FeedIcon name="photo" size={20} color="#087EFF" /><Text style={[ui.buttonText, { color: '#087EFF' }]}>{i18n.t("extra.library")}</Text></Pressable>
      </View>
      <Text style={ui.muted}>{story ? i18n.t("extra.shareAPhotoFor24HoursVisible") : i18n.t("extra.onePhotoUpTo10MbOr")}</Text>
      {!story && <>
        <TextInput accessibilityLabel={i18n.t("extra.postCaption")} placeholder={i18n.t("extra.writeACaption")} placeholderTextColor="#7C879F" selectionColor="#087EFF" value={caption} onChangeText={setCaption} onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 250)} editable={phase === 'idle'} multiline maxLength={2200} style={[ui.input, { minHeight: 120, textAlignVertical: 'top', color: '#0D1529', backgroundColor: '#F2F4F8' }]} />
        <Text style={[ui.muted, { textAlign: 'right' }]}>{caption.length}/2200</Text>
      </>}
      {phase !== 'idle' && <View style={{ gap: 10 }}><ActivityIndicator color="#087EFF" /><Text accessibilityLiveRegion="polite" style={ui.muted}>{phase === 'uploading' ? `Uploading ${Math.round(progress * 100)}%` : phase === 'publishing' ? 'Publishing…' : i18n.t("extra.preparingMedia")} {i18n.t("extra.keepThisScreenOpen")}</Text><View style={{ height: 5, backgroundColor: '#E5EDF7', borderRadius: 4 }}><View style={{ height: 5, backgroundColor: '#087EFF', borderRadius: 4, width: `${progress * 100}%` }} /></View></View>}
      {!!error && <View style={{ gap: 12 }}><Text accessibilityRole="alert" style={ui.error}>{error}</Text><Pressable disabled={phase !== 'idle'} style={ui.button} onPress={() => void submit()}><Text style={ui.buttonText}>{i18n.t("extra.retryPublication")}</Text></Pressable></View>}
    </ScrollView>
  </KeyboardAvoidingView>;
}
