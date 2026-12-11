import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BASE_URL } from '../../config/api';
import { parseContent } from '../../utils/parseContent';
import { openWhatsApp } from '../../utils/openService';

export default function ServiceDetail() {
  const router = useRouter();
  const { slug } = useLocalSearchParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(BASE_URL + '/services/' + slug);
        if (res.ok) setService(await res.json());
      } catch (err) {
        console.log('Could not load service');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const onButtonPress = () => {
    if (service.actionType === 'whatsapp' && service.phone) {
      openWhatsApp(service.phone, service.title);
    } else if (service.url) {
      Linking.openURL(service.url);
    }
  };

  const showButton =
    service &&
    ((service.actionType === 'whatsapp' && service.phone) || service.url);

  const blocks = service ? parseContent(service.pageContent) : [];

  return (
    <View className="flex-1 bg-white px-6 pt-12">
      <Pressable onPress={() => router.back()}>
        <Image
          source={require('../../../assets/images/arrow-back.png')}
          style={{ width: 32, height: 32 }}
        />
      </Pressable>

      {loading ? (
        <ActivityIndicator className="mt-10" color="#123D83" />
      ) : !service ? (
        <Text className="mt-10 text-center text-[#666666]">Service not found</Text>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            <Text className="mt-6 text-3xl font-extrabold text-[#111111]">
              {service.title}
            </Text>

            {blocks.map((b, i) =>
              b.type === 'h' ? (
                <Text key={i} className="mb-1 mt-5 text-lg font-extrabold text-[#111111]">
                  {b.text}
                </Text>
              ) : b.type === 'ul' ? (
                <View key={i} className="mt-2">
                  {b.items.map((x, j) => (
                    <View key={j} className="mb-1 flex-row">
                      <Text className="mr-2 text-[#444444]">{'\u2022'}</Text>
                      <Text className="flex-1 text-[14px] leading-[22px] text-[#444444]">{x}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text key={i} className="mt-3 text-[14px] leading-[22px] text-[#444444]">
                  {b.text}
                </Text>
              )
            )}
          </ScrollView>

          {showButton && (
            <Pressable
              onPress={onButtonPress}
              className="mb-8 h-12 items-center justify-center"
            >
              <Image
                source={require('../../../assets/images/button-gradient.png')}
                style={{ position: 'absolute', width: '100%', height: 48, borderRadius: 24 }}
              />
              <Text className="font-bold text-white">
                {service.ctaLabel || 'Continue'}
              </Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}