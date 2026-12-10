import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import InfoScreen, { Accordion } from '../../components/info/InfoScreen';
import usePage from '../../hooks/use-page';

export default function Help() {
  const router = useRouter();
  const state = usePage('help');
  const { page } = state;

  return (
    <InfoScreen title="Help" state={state} background="bg-[#F7F8FA]">
      {!!page && (
        <>
          <Text className="mx-4 mt-6 text-2xl font-bold text-[#111111]">{page.title}</Text>
          <Accordion items={page.sections} />
          <Text className="mt-8 text-center text-sm text-gray-500">Still need help?</Text>
          <Pressable
            onPress={() => router.push('/contact/contact')}
            className="mx-4 mt-3 h-14 items-center justify-center rounded-full bg-[#0E99C9]"
          >
            <Text className="text-lg font-bold text-white">Contact Us</Text>
          </Pressable>
        </>
      )}
    </InfoScreen>
  );
}
