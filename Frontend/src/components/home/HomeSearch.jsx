import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeSearch() {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push('/search')}
      className="mx-4 mt-2 mb-3 bg-slate-100 rounded-full px-3 h-11 flex-row items-center"
    >
      <MaterialCommunityIcons name="magnify" size={21} color="#64748b" />
      <Text className="flex-1 ml-2 text-sm text-slate-500">Search doctors, hospitals, conditions...</Text>
    </Pressable>
  );
}
