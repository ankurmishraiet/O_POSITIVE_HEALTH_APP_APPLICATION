import { Image, Pressable, Share, Text, View } from 'react-native';
import InfoScreen from '../../components/info/InfoScreen';
import usePage from '../../hooks/use-page';

export default function Refer() {
  const state = usePage('refer');
  const { page } = state;

  const invite = async () => {
    const message = page.link ? `${page.tagline}\n\nDownload the app: ${page.link}` : page.tagline;
    try {
      await Share.share({ message });
    } catch (err) {
      alert('Could not share. Please try again.');
    }
  };

  return (
    <InfoScreen
      title="Refer Family / Friends"
      state={state}
      background="bg-[#F7F8FA]"
      footer={
        page && (
          <View className="bg-white px-4 pb-6 pt-3">
            <Pressable onPress={invite} className="h-14 items-center justify-center rounded-full bg-[#0E99C9]">
              <Text className="text-lg font-bold text-white">Invite Now</Text>
            </Pressable>
          </View>
        )
      }
    >
      {!!page && (
        <View className="px-5">
          <Image
            source={require('../../../assets/images/acc-refer.png')}
            style={{ width: 90, height: 90, alignSelf: 'center', marginTop: 40 }}
            resizeMode="contain"
          />
          <Text className="mt-6 text-center text-2xl font-bold text-[#0F1F4D]">{page.title}</Text>
          {!!page.intro && <Text className="mt-3 text-center text-sm leading-6 text-gray-600">{page.intro}</Text>}

          {page.sections.length > 0 && (
            <View className="mt-8 rounded-2xl bg-white p-5" style={{ elevation: 2 }}>
              {page.sections.map((item, index) => (
                <View key={index} className="mb-3 flex-row">
                  <Text className="mr-3 text-base font-bold text-[#0E99C9]">✓</Text>
                  <Text className="flex-1 text-sm leading-6 text-gray-700">{item.heading || item.body}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </InfoScreen>
  );
}
