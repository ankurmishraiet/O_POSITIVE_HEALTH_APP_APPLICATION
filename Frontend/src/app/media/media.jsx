import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { showImage } from '../../config/api';
import { request } from '../../utils/request';

const TABS = ['All', 'YouTube', 'Videos', 'Blogs'];
const PREVIEW = { youtube: 10, uploads: 6, articles: 5 };
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

const cardShadow = {
  shadowColor: '#2846A0',
  shadowOpacity: 0.12,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 3 },
  elevation: 5,
};

// Category pills built from whatever categories the admin has used
function CategoryFilter({ items, value, onChange }) {
  const categories = [...new Set(items.map((item) => item.category?.trim()).filter(Boolean))];
  if (categories.length === 0) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 10 }}>
      {['All', ...categories].map((name) => {
        const active = value === name;
        return (
          <Pressable
            key={name}
            onPress={() => onChange(name)}
            className={`mr-2 rounded-full border px-4 py-1.5 ${active ? 'border-[#1B5FD8] bg-[#EAF2FF]' : 'border-[#D5DBE8] bg-white'}`}
          >
            <Text className={`text-[12px] font-semibold ${active ? 'text-[#1B5FD8]' : 'text-[#536176]'}`}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function SectionHeader({ title, onViewAll }) {
  return (
    <View className="mb-3 mt-5 flex-row items-center justify-between px-5">
      <Text className="text-[21px] font-extrabold text-[#111111]">{title}</Text>
      {onViewAll && (
        <Pressable onPress={onViewAll} hitSlop={8}>
          <Text className="text-[13px] font-extrabold text-[#1B5FD8]">View All</Text>
        </Pressable>
      )}
    </View>
  );
}

function Thumb({ uri, width, height, fallback }) {
  return uri ? (
    <Image source={{ uri: showImage(uri) }} style={{ width, height }} resizeMode="cover" />
  ) : (
    <View className="items-center justify-center bg-[#EEF0F6]" style={{ width, height }}>
      {fallback}
    </View>
  );
}

function VideoCard({ item, onPress, compact }) {
  if (compact) {
    return (
      <Pressable onPress={onPress} className="mr-3 overflow-hidden rounded-2xl bg-white" style={[{ width: 220 }, cardShadow]}>
        <Thumb uri={item.thumbnail} width={220} height={124} fallback={<Ionicons name="play" size={32} color="#1B5FD8" />} />
        <Text className="px-3 py-2 text-[13px] font-bold text-[#1B2A6B]" numberOfLines={2}>{item.title}</Text>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} className="mx-4 mb-3 h-[116px] flex-row overflow-hidden rounded-2xl bg-white" style={cardShadow}>
      <Thumb uri={item.thumbnail} width={144} height={116} fallback={<Ionicons name="play" size={32} color="#1B5FD8" />} />
      <View className="flex-1 justify-between p-[14px]">
        <Text className="text-[14px] font-extrabold leading-[22px] text-[#1B2A6B]" numberOfLines={3}>{item.title}</Text>
        <Text className="text-[12px] text-[#666666]">{item.createdAt?.slice(0, 10)}</Text>
      </View>
    </Pressable>
  );
}

function ArticleCard({ item, onPress }) {
  return (
    <Pressable onPress={onPress} className="mx-4 mb-3 h-[116px] flex-row overflow-hidden rounded-2xl bg-white" style={cardShadow}>
      <Thumb
        uri={item.image}
        width={144}
        height={116}
        fallback={<Text className="text-[28px] font-bold text-[#1B5FD8]">{item.title.charAt(0)}</Text>}
      />
      <View className="flex-1 justify-between p-[14px]">
        <Text className="text-[14px] font-extrabold leading-[22px] text-[#1B2A6B]" numberOfLines={3}>{item.title}</Text>
        <Text className="text-[12px] text-[#666666]" numberOfLines={1}>
          {[item.author, item.createdAt?.slice(0, 10)].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </Pressable>
  );
}

// Videos/photos uploaded by the admin; videos show a play icon on the poster
function MediaGrid({ items, onOpen }) {
  const { width } = useWindowDimensions();
  const size = (width - 16 * 2 - 8) / 2;

  return (
    <View className="flex-row flex-wrap justify-between px-4">
      {items.map((item) => {
        const isVideo = item.mediaType === 'video';
        const poster = isVideo ? item.thumbnail : item.image;
        return (
          <Pressable key={item._id} onPress={() => onOpen(item)} className="mb-3" style={{ width: size }}>
            <View className="overflow-hidden rounded-xl bg-[#EEF0F6]" style={{ width: size, height: size * 0.75 }}>
              {!!poster && <Image source={{ uri: showImage(poster) }} style={{ width: size, height: size * 0.75 }} resizeMode="cover" />}
              {isVideo && (
                <View className="absolute inset-0 items-center justify-center">
                  <View className="h-11 w-11 items-center justify-center rounded-full bg-black/50">
                    <Ionicons name="play" size={24} color="#FFFFFF" />
                  </View>
                </View>
              )}
            </View>
            {!!item.title && (
              <Text className="mt-1 text-[13px] font-bold text-[#1B2A6B]" numberOfLines={2}>{item.title}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function PhotoViewer({ photos, index, onClose }) {
  const { width, height } = useWindowDimensions();
  if (index === null) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black">
        <Pressable onPress={onClose} hitSlop={12} className="absolute right-5 top-12 z-10">
          <Ionicons name="close" size={30} color="#FFFFFF" />
        </Pressable>
        <FlatList
          data={photos}
          horizontal
          pagingEnabled
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(item) => item._id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={{ width, height }} className="items-center justify-center">
              <Image source={{ uri: showImage(item.image) }} style={{ width, height: height * 0.7 }} resizeMode="contain" />
              {!!item.title && <Text className="mt-4 px-6 text-center text-base text-white">{item.title}</Text>}
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const subscribe = async () => {
    const value = email.trim();
    if (!EMAIL_REGEX.test(value)) {
      setStatus({ type: 'error', text: 'Please enter a valid email, like name@gmail.com' });
      return;
    }
    try {
      setLoading(true);
      const data = await request('/newsletter/subscribe', { method: 'POST', body: { email: value } });
      setStatus({ type: 'success', text: data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="mx-4 mt-6 rounded-2xl bg-[#EAF2FF] p-4">
      <Text className="text-[17px] font-extrabold text-[#1B2A6B]">Get health tips by email</Text>
      <Text className="mt-1 text-[13px] text-[#1B5FD8]">New blogs, health camps and offers, once a week</Text>
      <View className="mt-3 flex-row items-center">
        <TextInput
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            if (status.text) setStatus({ type: '', text: '' });
          }}
          placeholder="name@gmail.com"
          placeholderTextColor="#9AA3B5"
          keyboardType="email-address"
          autoCapitalize="none"
          className="h-11 flex-1 rounded-xl bg-white px-3 text-sm text-[#0F2A6B]"
        />
        <Pressable
          onPress={subscribe}
          disabled={loading}
          className={`ml-2 h-11 items-center justify-center rounded-xl bg-[#1B5FD8] px-4 ${loading ? 'opacity-60' : ''}`}
        >
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text className="font-bold text-white">Subscribe</Text>}
        </Pressable>
      </View>
      {!!status.text && (
        <Text className={`mt-2 text-xs ${status.type === 'error' ? 'text-[#D93025]' : 'text-[#16803C]'}`}>{status.text}</Text>
      )}
    </View>
  );
}

export default function Media() {
  const router = useRouter();
  const [tab, setTab] = useState('All');
  const [category, setCategory] = useState('All');
  const [data, setData] = useState({ videos: [], gallery: [], articles: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(null);

  const loadData = useCallback(async () => {
    const [videos, gallery, articles] = await Promise.all(
      ['/videos', '/gallery', '/articles'].map((path) => request(path).catch(() => []))
    );
    setData({ videos, gallery, articles });
  }, []);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const openVideo = (item) =>
    router.push({ pathname: '/video-player', params: { url: item.youtubeUrl, title: item.title } });
  const openArticle = (item) => router.push({ pathname: '/article-details', params: { id: item._id } });

  const changeTab = (name) => {
    setTab(name);
    setCategory('All');
  };

  const byCategory = (items) => (category === 'All' ? items : items.filter((item) => item.category?.trim() === category));

  const isAll = tab === 'All';
  const videos = isAll ? data.videos.slice(0, PREVIEW.youtube) : byCategory(data.videos);
  const uploads = isAll ? data.gallery.slice(0, PREVIEW.uploads) : byCategory(data.gallery);
  const photos = uploads.filter((item) => item.mediaType !== 'video');

  const openUpload = (item) => {
    if (item.mediaType === 'video') {
      router.push({ pathname: '/media-video', params: { url: item.image, title: item.title } });
    } else {
      setViewerIndex(photos.findIndex((photo) => photo._id === item._id));
    }
  };
  const articles = isAll ? data.articles.slice(0, PREVIEW.articles) : data.articles;
  const empty = (text) => <Text className="px-5 text-center text-[#666666]">{text}</Text>;

  return (
    <View className="flex-1 bg-white">
      <View className="items-center pt-9">
        <Image
          source={require('../../../assets/images/logo-spaced.png')}
          style={{ width: 130, height: 66 }}
          resizeMode="contain"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="max-h-12 flex-grow-0" contentContainerStyle={{ paddingHorizontal: 16 }}>
        {TABS.map((name) => (
          <Pressable
            key={name}
            onPress={() => changeTab(name)}
            className={`mr-2 h-9 justify-center rounded-full px-5 ${tab === name ? 'bg-[#1B5FD8]' : 'bg-[#EEF0F6]'}`}
          >
            <Text className={`text-[13px] font-bold ${tab === name ? 'text-white' : 'text-[#536176]'}`}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator className="mt-10" color="#1B5FD8" />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {(isAll || tab === 'YouTube') && (
            <>
              <SectionHeader title="YouTube Videos" onViewAll={isAll ? () => changeTab('YouTube') : null} />
              {tab === 'YouTube' && <CategoryFilter items={data.videos} value={category} onChange={setCategory} />}
              {videos.length === 0 && empty('No YouTube videos yet')}
              {isAll ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}>
                  {videos.map((item) => (
                    <VideoCard key={item._id} item={item} compact onPress={() => openVideo(item)} />
                  ))}
                </ScrollView>
              ) : (
                videos.map((item) => <VideoCard key={item._id} item={item} onPress={() => openVideo(item)} />)
              )}
            </>
          )}

          {(isAll || tab === 'Videos') && (
            <>
              <SectionHeader title="Videos" onViewAll={isAll ? () => changeTab('Videos') : null} />
              {tab === 'Videos' && <CategoryFilter items={data.gallery} value={category} onChange={setCategory} />}
              {uploads.length === 0 ? empty('No videos yet') : <MediaGrid items={uploads} onOpen={openUpload} />}
            </>
          )}

          {(isAll || tab === 'Blogs') && (
            <>
              <SectionHeader title="Blogs" onViewAll={isAll ? () => changeTab('Blogs') : null} />
              {articles.length === 0 && empty('No blogs yet')}
              {articles.map((item) => (
                <ArticleCard key={item._id} item={item} onPress={() => openArticle(item)} />
              ))}
            </>
          )}

          {(isAll || tab === 'Blogs') && <NewsletterBox />}
        </ScrollView>
      )}

      <PhotoViewer photos={photos} index={viewerIndex} onClose={() => setViewerIndex(null)} />
    </View>
  );
}
