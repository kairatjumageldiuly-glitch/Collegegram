import { useTranslation } from 'react-i18next';
import i18n from '@/locales';
import { usePaginatedQuery } from 'convex/react';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions, type ViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type SocialPost } from '@/lib/social';
import { Header, ConnectionStatus, LoadMore, ui } from './ui';
import { HomeHeader } from '../home-layout';
import { Stories } from './stories';
import { PostCard } from './post-card';

export function LiveHome() {
  useTranslation();
  const insets = useSafeAreaInsets(); const router = useRouter(); const { width } = useWindowDimensions(); const s = width / 390;
  const { results, status, loadMore } = usePaginatedQuery(api.posts.list, { feed: 'home' }, { initialNumItems: 20 });
  const [visible, setVisible] = useState<string[]>([]);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken<SocialPost>[] }) => setVisible(viewableItems.map(item => item.item._id))).current;
  return <View style={[ui.screen, { paddingTop: Math.max(40 * s, insets.top - 15 * s) }]}><HomeHeader /><ConnectionStatus />
    <FlatList data={results} keyExtractor={item => item._id} ListHeaderComponent={<><Stories /><Pressable accessibilityRole="button" accessibilityLabel={i18n.t('common.newPost')} onPress={() => router.push('/compose')} style={[ui.button, { alignSelf: 'stretch', alignItems: 'center', marginHorizontal: 18 * s, marginVertical: 12 * s }]}><Text style={ui.buttonText}>{i18n.t('common.newPost')}</Text></Pressable></>} contentInsetAdjustmentBehavior="never" renderItem={({ item }) => <PostCard home post={item} visible={visible.includes(item._id)} />} onViewableItemsChanged={onViewableItemsChanged} viewabilityConfig={{ itemVisiblePercentThreshold: 60 }} onEndReached={() => { if (status === 'CanLoadMore') loadMore(20); }} onEndReachedThreshold={0.5} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      ListEmptyComponent={status !== 'LoadingFirstPage' ? <View style={{ padding: 32, gap: 16, alignItems: 'center' }}><Text style={ui.title}>{i18n.t("extra.yourFeedStartsHere")}</Text><Text style={[ui.muted, { textAlign: 'center' }]}>{i18n.t("extra.shareYourFirstMomentOrDiscoverPeople")}</Text><Pressable style={ui.button} onPress={() => router.push('/compose')}><Text style={ui.buttonText}>{i18n.t("common.createPost")}</Text></Pressable><Pressable onPress={() => router.navigate('/explore')}><Text style={ui.link}>{i18n.t("extra.exploreTheCommunity")}</Text></Pressable></View> : null}
      ListFooterComponent={<LoadMore status={status} loadMore={loadMore} />} />
  </View>;
}
