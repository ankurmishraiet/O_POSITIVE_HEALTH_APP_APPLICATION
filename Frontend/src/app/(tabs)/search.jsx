import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { showImage } from '../../config/api';
import useCity from '../../hooks/use-city';
import { request } from '../../utils/request';

const DEBOUNCE_MS = 400;
const EMPTY = { doctors: [], hospitals: [], conditions: [], services: [], videos: [], articles: [] };

const SECTIONS = [
  {
    key: 'doctors',
    title: 'Doctors',
    icon: 'doctor',
    image: (item) => item.photo,
    subtitle: (item) => [item.specialty, item.hospital, item.city].filter(Boolean).join(' · '),
    route: (item) => ({ pathname: '/doctor-details', params: { id: item._id } }),
  },
  {
    key: 'hospitals',
    title: 'Hospitals',
    icon: 'hospital-building',
    image: (item) => item.image,
    subtitle: (item) => [item.address, item.city].filter(Boolean).join(', '),
    route: (item) => ({ pathname: '/hospital-details', params: { id: item._id } }),
  },
  {
    key: 'conditions',
    title: 'Treatments',
    icon: 'medical-bag',
    image: (item) => item.iconUrl,
    route: (item) => `/conditions/${item.slug}`,
  },
  {
    key: 'services',
    title: 'Services',
    icon: 'apps',
    image: (item) => item.iconUrl,
    label: (item) => item.title,
    route: (item) => `/service/${item.slug}`,
  },
  {
    key: 'videos',
    title: 'Videos',
    icon: 'play-circle-outline',
    image: (item) => item.thumbnail,
    label: (item) => item.title,
    route: (item) => ({ pathname: '/video-player', params: { url: item.youtubeUrl, title: item.title } }),
  },
  {
    key: 'articles',
    title: 'Blogs',
    icon: 'file-document-outline',
    image: (item) => item.image,
    label: (item) => item.title,
    subtitle: (item) => item.author,
    route: (item) => ({ pathname: '/article-details', params: { id: item._id } }),
  },
];

function ResultRow({ section, item, onPress }) {
  const image = section.image(item);
  const label = section.label ? section.label(item) : item.name;
  const subtitle = section.subtitle?.(item);

  return (
    <Pressable onPress={onPress} className="mb-2 flex-row items-center rounded-2xl bg-white p-3" style={{ elevation: 2 }}>
      {image ? (
        <Image source={{ uri: showImage(image) }} className="h-12 w-12 rounded-xl" resizeMode="cover" />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-[#EAF5FC]">
          <MaterialCommunityIcons name={section.icon} size={24} color="#087BC1" />
        </View>
      )}
      <View className="ml-3 flex-1">
        <Text className="text-[15px] font-bold text-[#1B2A6B]" numberOfLines={1}>{label}</Text>
        {!!subtitle && <Text className="mt-0.5 text-xs text-slate-500" numberOfLines={1}>{subtitle}</Text>}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color="#94A3B8" />
    </Pressable>
  );
}

export default function Search() {
  const router = useRouter();
  const [city] = useCity();
  const [query, setQuery] = useState('');
  const [onlyMyCity, setOnlyMyCity] = useState(true);
  const [results, setResults] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  const text = query.trim();

  useEffect(() => {
    if (text.length < 2) {
      setResults(EMPTY);
      setError('');
      return undefined;
    }

    const id = ++latestRequest.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: text, ...(onlyMyCity && city ? { city } : {}) });
        const data = await request('/search?' + params.toString());
        if (id === latestRequest.current) {
          setResults(data);
          setError('');
        }
      } catch (err) {
        if (id === latestRequest.current) setError(err.message);
      } finally {
        if (id === latestRequest.current) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [text, onlyMyCity, city]);

  const hasResults = SECTIONS.some((section) => results[section.key]?.length);

  return (
    <View className="flex-1 bg-[#F7F8FA] pt-12">
      <View className="px-4">
        <Text className="text-2xl font-extrabold text-[#111111]">Search</Text>

        <View className="mt-3 h-12 flex-row items-center rounded-full bg-white px-4" style={{ elevation: 2 }}>
          <MaterialCommunityIcons name="magnify" size={22} color="#64748b" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
            placeholder="Search doctors, hospitals, treatments..."
            placeholderTextColor="#94A3B8"
            className="ml-2 flex-1 text-sm text-slate-800"
          />
          {loading ? (
            <ActivityIndicator color="#087BC1" />
          ) : (
            !!query && (
              <Pressable onPress={() => setQuery('')} hitSlop={10}>
                <MaterialCommunityIcons name="close-circle" size={20} color="#94A3B8" />
              </Pressable>
            )
          )}
        </View>

        <Pressable onPress={() => setOnlyMyCity(!onlyMyCity)} className="mt-3 flex-row items-center self-start">
          <MaterialCommunityIcons
            name={onlyMyCity ? 'checkbox-marked' : 'checkbox-blank-outline'}
            size={20}
            color="#087BC1"
          />
          <Text className="ml-1 text-sm text-slate-700">Doctors and hospitals in {city} only</Text>
        </Pressable>
      </View>

      <ScrollView className="mt-3 px-4" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 120 }}>
        {text.length < 2 && (
          <Text className="mt-10 text-center text-slate-500">Kam se kam 2 akshar likho</Text>
        )}

        {!!error && <Text className="mt-10 text-center text-[#D93025]">{error}</Text>}

        {text.length >= 2 && !loading && !error && !hasResults && (
          <Text className="mt-10 text-center text-slate-500">"{text}" ke liye kuch nahi mila</Text>
        )}

        {SECTIONS.map((section) =>
          results[section.key]?.length ? (
            <View key={section.key} className="mb-3">
              <Text className="mb-2 mt-2 text-base font-extrabold text-[#111111]">{section.title}</Text>
              {results[section.key].map((item) => (
                <ResultRow
                  key={item._id}
                  section={section}
                  item={item}
                  onPress={() => router.push(section.route(item))}
                />
              ))}
            </View>
          ) : null
        )}
      </ScrollView>
    </View>
  );
}
