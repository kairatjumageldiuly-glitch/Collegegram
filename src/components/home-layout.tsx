import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { usePathname, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

export function HomeHeader() {
  const { t } = useTranslation();
  const router = useRouter();
  const preview = usePathname().startsWith('/design-preview');
  const { width, height } = useWindowDimensions();
  const s = width / 390;
  const v = height / 916;

  return <View style={{ minHeight: Math.max(54 * v, 46), marginHorizontal: 14 * s, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Image source={require('../../assets/images/logo.png')} style={{ width: 38 * s, height: 38 * s }} />
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ flex: 1, color: '#0D1529', fontSize: 23 * s, fontWeight: '700', letterSpacing: -0.8 * s }}>Collegegram</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={t('extra.searchPeopleAndPosts')} onPress={() => router.navigate(preview ? '/design-preview/explore' : '/explore')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#087EFF', alignItems: 'center', justifyContent: 'center' }}>
      <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={25} tintColor="#FFFFFF" fallback={<Text style={{ color: '#FFFFFF', fontSize: 22 }}>🔍</Text>} />
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={t('common.createPost')} onPress={() => router.push('/compose')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#E8F1FF', alignItems: 'center', justifyContent: 'center' }}>
      <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={27} tintColor="#087EFF" fallback={<Text style={{ color: '#087EFF', fontSize: 30, lineHeight: 34 }}>+</Text>} />
    </Pressable>
  </View>;
}
