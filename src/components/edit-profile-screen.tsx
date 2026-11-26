import { useTranslation } from 'react-i18next';
import i18n, { languages, selectLanguage } from '@/locales';
import { Image, type ImageSource } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { validateProfile, type ProfileDraft } from '@/lib/profile-form';
import { FeedIcon, type IconName } from './feed-icon';

type Props = { initial: ProfileDraft; avatar: ImageSource; onSave: (profile: ProfileDraft) => void; onClose: () => void };
export function EditProfileScreen({ initial, avatar, onSave, onClose }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initial);
  const [picking, setPicking] = useState(false);
  const pickingRef = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const fieldOffsets = useRef<Partial<Record<keyof ProfileDraft, number>>>({});
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const s = width / 390;
  const v = Math.max(0.82, (height - insets.top - 20) / 820);
  const fs = (n: number) => n * s;
  const update = (key: keyof ProfileDraft, value: string) => setDraft(current => ({ ...current, [key]: value }));
  const dirty = Object.keys(draft).some(key => draft[key as keyof ProfileDraft] !== initial[key as keyof ProfileDraft]);
  const close = () => dirty ? Alert.alert(i18n.t("extra.discardChanges"), i18n.t("extra.yourUnsavedProfileChangesWillBeLost"), [{ text: 'Keep editing', style: 'cancel' }, { text: i18n.t("common.discard"), style: 'destructive', onPress: onClose }]) : onClose();
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => listener.remove();
  }, [close]);
  function save() {
    const error = validateProfile(draft);
    if (error) return Alert.alert(i18n.t("extra.checkYourProfile"), error);
    onSave({ ...draft, username: draft.username.trim(), name: draft.name.trim(), website: draft.website.trim(), location: draft.location.trim(), college: draft.college?.trim() });
  }
  async function changePhoto() {
    if (pickingRef.current) return;
    pickingRef.current = true; setPicking(true);
    try {
      const ImagePicker = await import('expo-image-picker');
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsEditing: false });
      if (result.canceled) return;
      const image = result.assets[0];
      const mime = image.mimeType?.toLowerCase();
      if (mime ? !['image/jpeg', 'image/png', 'image/jpg'].includes(mime) : !/\.(jpe?g|png)$/i.test(image.fileName ?? image.uri)) {
        Alert.alert(i18n.t("extra.chooseAJpgOrPng"), i18n.t("extra.pleaseSelectAJpgOrPngImage")); return;
      }
      if (image.fileSize == null || image.fileSize > 5 * 1024 * 1024) {
        Alert.alert(i18n.t("extra.chooseASmallerPhoto2"), i18n.t("extra.selectAnImageWithAKnownSize")); return;
      }
      update('photoUri', image.uri);
    } catch { Alert.alert(i18n.t("extra.unableToOpenPhotos"), i18n.t("extra.pleaseTryOpeningThePhotoLibraryAgain")); }
    finally { pickingRef.current = false; setPicking(false); }
  }
  const field = (key: 'username' | 'name' | 'bio' | 'website' | 'location' | 'college', label: string, icon: IconName | '@', helper?: string) => (
    <View onLayout={event => { fieldOffsets.current[key] = event.nativeEvent.layout.y; }} style={{ marginTop: (key === 'username' ? 12 : key === 'website' ? 15 : helper || key === 'bio' ? 14 : 11) * v }}>
      <Text style={{ color: '#65718B', fontSize: fs(12.5), fontWeight: '500', marginLeft: fs(3), marginBottom: 5 * v }}>{label}</Text>
      <View style={[styles.field, { borderRadius: fs(18), minHeight: (key === 'bio' ? 70 : 43) * v, paddingHorizontal: fs(16), gap: fs(20), alignItems: key === 'bio' ? 'flex-start' : 'center', paddingTop: key === 'bio' ? 12 * v : 0 }]}>
        {icon === '@' ? <Text style={{ color: '#626D84', fontSize: fs(21), fontWeight: '600', width: fs(20), textAlign: 'center' }}>@</Text> : <FeedIcon name={icon} size={fs(19)} color="#626D84" />}
        <TextInput accessibilityLabel={label} value={draft[key]} onChangeText={value => update(key, value)} onFocus={() => { setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, (fieldOffsets.current[key] ?? 0) - 12 * v), animated: true }), 250); }} style={{ flex: 1, padding: 0, color: key === 'website' ? '#58647B' : '#0D1529', fontSize: fs(14.5), lineHeight: 19 * v, minHeight: key === 'bio' ? 42 * v : 43 * v, paddingBottom: key === 'bio' ? 15 * v : 0 }} multiline={key === 'bio'} textAlignVertical={key === 'bio' ? 'top' : 'center'} maxLength={key === 'bio' ? 150 : key === 'username' ? 30 : key === 'name' ? 60 : key === 'college' ? 100 : 200} autoCapitalize={key === 'username' || key === 'website' ? 'none' : 'sentences'} autoCorrect={key !== 'username' && key !== 'website'} returnKeyType={key === 'bio' ? 'default' : 'done'} />
        {key === 'bio' && <Text accessibilityLabel={i18n.t("a11y.bioLength", { count: draft.bio.length })} style={{ position: 'absolute', bottom: 9 * v, right: fs(14), fontSize: fs(10.5), color: '#8490A8' }}>{draft.bio.length}/150</Text>}
      </View>
      {helper && <Text style={{ fontSize: fs(10.5), color: '#818CA5', marginTop: 6 * v, marginLeft: key === 'username' ? fs(45) : fs(13), lineHeight: 14 * v }}>{helper}</Text>}
    </View>
  );
  return (
    <KeyboardAvoidingView style={[styles.screen, { paddingTop: Math.max(0, insets.top - 4) }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar style="dark" />
      <View style={{ height: 45 * v, marginHorizontal: fs(18), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("common.back")} onPress={close} style={[styles.save, { width: fs(60), height: 39 * v, borderRadius: fs(16) }]}><FeedIcon name="back" size={fs(21)} color="white" /></Pressable>
        <Text pointerEvents="none" style={{ position: 'absolute', left: fs(60), right: fs(60), textAlign: 'center', fontSize: fs(17), fontWeight: '700', letterSpacing: -0.4, color: '#0D1529' }}>{i18n.t("profile.edit")}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={i18n.t("extra.saveProfile")} disabled={picking} onPress={save} style={[styles.save, { width: fs(60), height: 39 * v, borderRadius: fs(16) }]}><Text style={{ color: 'white', fontSize: fs(14), fontWeight: '600' }}>{i18n.t("common.save")}</Text></Pressable>
      </View>
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: fs(18), paddingBottom: Math.min(insets.bottom, 34) + 60 * v }}>
        <View style={{ alignItems: 'center', paddingTop: 12 * v }}>
          <View style={{ width: fs(128), height: 126 * v }}><Image source={draft.photoUri ? { uri: draft.photoUri } : avatar} style={{ width: fs(128), height: 126 * v, borderRadius: fs(70) }} /><Pressable accessibilityRole="button" accessibilityLabel={i18n.t("extra.changeProfilePhoto")} disabled={picking} onPress={changePhoto} style={[styles.camera, { width: fs(37), height: fs(37), borderRadius: fs(20), bottom: -1, right: -1 }]}>{picking ? <ActivityIndicator color="white" /> : <FeedIcon name="camera" size={fs(21)} color="white" />}</Pressable></View>
          <Pressable accessibilityRole="button" disabled={picking} onPress={changePhoto} style={{ marginTop: 9 * v, paddingVertical: 2 * v }}><Text style={{ color: '#087EFF', fontSize: fs(13.5), fontWeight: '500' }}>{i18n.t("profile.changePhoto")}</Text></Pressable>
          <Text style={{ color: '#818CA5', fontSize: fs(10.5), marginTop: 2 * v }}>{i18n.t("extra.jpgPngUpTo5mb")}</Text>
        </View>
        {field('username', i18n.t("profile.username"), '@', i18n.t("extra.thisIsHowPeopleFindYouOn"))}
        {field('name', i18n.t("profile.displayName"), 'profile', i18n.t("extra.thisIsYourPublicName"))}
        {field('bio', i18n.t("profile.bio"), 'bio')}
        {field('website', 'Website', 'link')}
        {field('location', i18n.t("profile.location"), 'location')}
        {field('college', i18n.t('profile.college'), 'profile')}
        <View style={{ marginTop: 18 * v }}>
          <Text accessibilityRole="header" style={{ color: '#65718B', fontSize: fs(12.5), fontWeight: '500', marginLeft: fs(3), marginBottom: 7 * v }}>{t('language.title')}</Text>
          <View style={{ backgroundColor: '#F4F5F7', borderWidth: 1, borderColor: '#E7EAF0', borderRadius: fs(18), overflow: 'hidden' }}>
            {languages.map((language, index) => {
              const selected = i18n.resolvedLanguage === language;
              return <Pressable
                key={language}
                accessibilityRole="radio"
                accessibilityLabel={t(language === 'en' ? 'language.english' : language === 'kk' ? 'language.kazakh' : 'language.russian')}
                accessibilityState={{ selected }}
                onPress={() => { void selectLanguage(language).catch(() => Alert.alert(t('common.error'))); }}
                style={{ minHeight: 44, paddingHorizontal: fs(16), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: selected ? '#E8F1FF' : 'transparent', borderBottomWidth: index < languages.length - 1 ? StyleSheet.hairlineWidth : 0, borderBottomColor: '#E7EAF0' }}
              >
                <Text style={{ color: '#0D1529', fontSize: fs(14.5), fontWeight: selected ? '600' : '400' }}>{t(language === 'en' ? 'language.english' : language === 'kk' ? 'language.kazakh' : 'language.russian')}</Text>
                {selected && <FeedIcon name="check" size={fs(18)} color="#087EFF" />}
              </Pressable>;
            })}
          </View>
        </View>
        <Pressable accessibilityRole="button" disabled={picking} onPress={save} style={[styles.save, { height: 43 * v, borderRadius: fs(22), marginTop: 15 * v }]}><Text style={{ color: 'white', fontSize: fs(14.5), fontWeight: '500' }}>{i18n.t("profile.saveChanges")}</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: '#FCFDFE' }, field: { backgroundColor: '#F4F5F7', borderWidth: 1, borderColor: '#E7EAF0', flexDirection: 'row' }, save: { backgroundColor: '#087EFF', alignItems: 'center', justifyContent: 'center' }, camera: { position: 'absolute', backgroundColor: '#087EFF', borderWidth: 2, borderColor: 'white', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 8px #087EFF22' } });
