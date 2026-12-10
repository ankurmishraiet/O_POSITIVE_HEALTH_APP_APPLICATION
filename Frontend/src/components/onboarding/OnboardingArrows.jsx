import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Top arrows for the intro slides: back goes to the previous slide, next goes forward
export default function OnboardingArrows({ next, showBack = true }) {
  const router = useRouter();

  return (
    <View className="absolute left-0 right-0 top-3 z-10 flex-row justify-between px-5">
      {showBack ? (
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="h-10 w-10 items-center justify-center rounded-full bg-white"
          style={{ elevation: 3 }}
        >
          <Ionicons name="arrow-back" size={22} color="#0F2A6B" />
        </Pressable>
      ) : (
        <View />
      )}
      <Pressable
        onPress={() => router.push(next)}
        hitSlop={12}
        className="h-10 w-10 items-center justify-center rounded-full bg-blue-700"
        style={{ elevation: 3 }}
      >
        <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
