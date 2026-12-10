import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

export function ScreenHeader({ title }) {
  const router = useRouter();
  return (
    <View className="flex-row items-center bg-white px-4 pb-4 pt-12" style={{ elevation: 3 }}>
      <Pressable onPress={() => router.back()} className="p-2" hitSlop={8}>
        <Image source={require('../../../assets/images/arrow-back.png')} style={{ width: 22, height: 22 }} resizeMode="contain" />
      </Pressable>
      <Text className="ml-4 text-xl font-bold text-[#111111]">{title}</Text>
    </View>
  );
}

// Shared shell: header + loader + error + pull to refresh
export default function InfoScreen({ title, state, background = 'bg-white', children, footer }) {
  const { loading, error, refreshing, refresh } = state;

  return (
    <View className={`flex-1 ${background}`}>
      <ScreenHeader title={title} />
      {loading ? (
        <ActivityIndicator className="mt-10" color="#0E99C9" />
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        >
          {!!error && <Text className="mx-5 mt-6 text-center text-[#D93025]">{error}</Text>}
          {children}
        </ScrollView>
      )}
      {footer}
    </View>
  );
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(null);

  return items.map((item, index) => (
    <Pressable
      key={`${item.heading}-${index}`}
      onPress={() => setOpen(open === index ? null : index)}
      className="mx-4 mt-3 rounded-2xl bg-white p-4"
      style={{ elevation: 2 }}
    >
      <View className="flex-row items-center">
        <Text className="flex-1 pr-3 text-[15px] font-bold leading-5 text-[#0F1F4D]">{item.heading}</Text>
        <Text className="text-xl font-bold text-[#0E99C9]">{open === index ? '−' : '+'}</Text>
      </View>
      {open === index && !!item.body && <Text className="mt-3 text-sm leading-6 text-gray-700">{item.body}</Text>}
    </Pressable>
  ));
}

export function Sections({ sections }) {
  return sections.map((item, index) => (
    <View key={index} className="mx-5 mt-6">
      {!!item.heading && <Text className="text-base font-bold text-[#0F1F4D]">{item.heading}</Text>}
      {!!item.body && <Text className="mt-2 text-sm leading-6 text-gray-700">{item.body}</Text>}
    </View>
  ));
}
