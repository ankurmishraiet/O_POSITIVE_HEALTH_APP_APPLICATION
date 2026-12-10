import { ActivityIndicator, Image, Linking, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { showImage } from '../../config/api';
import { SUPPORT_PHONE, WHATSAPP_NUMBER } from '../../constants/contact';
import usePage from '../../hooks/use-page';

const digits = (value) => String(value || '').replace(/\D/g, '');

const openLink = (url) => Linking.openURL(url).catch(() => alert('Ye app is phone par nahi khul paayi'));

export default function About() {
  const router = useRouter();
  const { page, error, refreshing, refresh: onRefresh } = usePage('about');

  const phone = digits(page?.phone) || SUPPORT_PHONE;
  const whatsapp = digits(page?.whatsapp) || WHATSAPP_NUMBER;

  return (
    <View className="flex-1 bg-white">
      <View className="mt-12 h-14 flex-row items-center border-b border-[#E5E9F0] px-5">
        <Pressable onPress={() => router.back()}>
          <Image source={require('../../../assets/images/arrow-back.png')} style={{ width: 28, height: 28 }} />
        </Pressable>
        <Text className="ml-4 text-xl font-extrabold text-[#0F1F4D]">About Us</Text>
      </View>

      <View className="h-14 flex-row items-center px-4">
        <Image source={require('../../../assets/images/logo-spaced.png')} style={{ width: 150, height: 44 }} resizeMode="contain" />
        <View className="flex-1" />
        <Pressable onPress={() => openLink(`tel:+${phone}`)} hitSlop={8}>
          <Image source={require('../../../assets/images/about-phone.png')} style={{ width: 22, height: 22 }} />
        </Pressable>
        <Pressable onPress={() => openLink(`https://wa.me/${whatsapp}`)} hitSlop={8} className="ml-4">
          <Image source={require('../../../assets/images/about-wa.png')} style={{ width: 24, height: 24 }} />
        </Pressable>
        <Pressable onPress={() => router.push('/contact/contact')} hitSlop={8} className="ml-4">
          <Image source={require('../../../assets/images/about-support.png')} style={{ width: 24, height: 24 }} />
        </Pressable>
      </View>

      {!page && !error ? (
        <ActivityIndicator className="mt-10" color="#1B3FA0" />
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {!!page?.tagline && (
            <View className="h-7 items-center justify-center bg-[#1B3FA0]">
              <Text className="text-xs font-extrabold text-white">{page.tagline} ››</Text>
            </View>
          )}

          <Image
            source={page?.image ? { uri: showImage(page.image) } : require('../../../assets/images/about-team.png')}
            style={{ width: '100%', height: 215, marginTop: 20 }}
            resizeMode="cover"
          />

          <View className="min-h-full bg-[#F0F6FD] px-5 pb-8 pt-6">
            {!!error && <Text className="mb-4 text-center text-[#D93025]">{error}</Text>}

            {!!page && (
              <>
                <Text className="text-2xl font-extrabold text-[#0F1F4D]">{page.title}</Text>
                <View className="mt-2 h-[3px] w-16 bg-[#F28C00]" />

                {page.sections.map((section, index) => (
                  <View key={index} className="mt-5">
                    {!!section.heading && <Text className="mb-1 text-base font-extrabold text-[#123D83]">{section.heading}</Text>}
                    {!!section.body && <Text className="text-sm leading-6 text-gray-800">{section.body}</Text>}
                  </View>
                ))}

                {!!page.email && (
                  <Pressable onPress={() => openLink(`mailto:${page.email}`)} className="mt-6">
                    <Text className="text-sm text-gray-800">
                      Email: <Text className="font-bold text-[#1B3FA0]">{page.email}</Text>
                    </Text>
                  </Pressable>
                )}
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
