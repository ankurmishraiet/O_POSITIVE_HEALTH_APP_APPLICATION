import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BASE_URL, ICON_MAP } from '../../config/api';
import { openService } from '../../utils/openService';

const cardShadow = {
  shadowColor: '#2846A0',
  shadowOpacity: 0.12,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 3 },
  elevation: 5,
};

export default function Services() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(BASE_URL + '/services');
        const data = await res.json();
        if (Array.isArray(data)) setServices(data);
      } catch (err) {
        console.log('Could not load services');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <View className="flex-1 bg-white pt-12">
      <Pressable className="px-6" onPress={() => router.back()}>
        <Image
          source={require('../../../assets/images/arrow-back.png')}
          style={{ width: 32, height: 32 }}
        />
      </Pressable>

      <Image
        source={require('../../../assets/images/logo-spaced.png')}
        style={{ width: 130, height: 66, alignSelf: 'center' }}
        resizeMode="contain"
      />

      <Text className="mb-3 mt-4 px-6 text-3xl font-extrabold text-[#111111]">
        Healthcare Services
      </Text>

      {loading ? (
        <ActivityIndicator className="mt-10" color="#123D83" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
          <View className="flex-row flex-wrap px-3">
            {services.map((item) => (
              <View key={item._id} className="w-1/2 p-1">
                <Pressable
                  onPress={() => openService(item, router)}
                  className="items-center rounded-2xl bg-white px-3 py-5"
                  style={[cardShadow, { minHeight: 150 }]}
                >
                  <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#EAF3FC]">
                    {item.iconUrl ? (
                      <Image
                        source={{ uri: item.iconUrl }}
                        style={{ width: 56, height: 56 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name={ICON_MAP[item.iconKey] || ICON_MAP.apps}
                        size={28}
                        color="#087BC1"
                      />
                    )}
                  </View>

                  <Text className="mt-3 text-center text-[13px] font-extrabold text-[#111111]">
                    {item.title}
                  </Text>

                  {item.description ? (
                    <Text
                      numberOfLines={2}
                      className="mt-1 text-center text-[11px] leading-[15px] text-[#666666]"
                    >
                      {item.description}
                    </Text>
                  ) : null}
                </Pressable>
              </View>
            ))}
          </View>

          {services.length === 0 && (
            <Text className="mt-10 text-center text-[#666666]">No services available</Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}