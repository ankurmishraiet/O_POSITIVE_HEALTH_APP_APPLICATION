import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const images = {
  topOrange: require('../../../assets/images/top-orange.png'),
  topBlue: require('../../../assets/images/top-blue.png'),
  bottomLight: require('../../../assets/images/bottom-light.png'),
  bottomOrange: require('../../../assets/images/bottom-orange.png'),
  bottomBlue: require('../../../assets/images/bottom-blue.png'),
  logo: require('../../../assets/images/logo-spaced.png'),
};

export default function AuthLayout({ illustration, title, subtitle, onBack, onNext, nextDisabled, children }) {
  const { width, height } = useWindowDimensions();
  const s = Math.min(width / 393, height / 852);

  return (
    <View className="flex-1 bg-white">
      <Image source={images.topOrange} style={{ position: 'absolute', top: 0, right: 0, width: 158 * s, height: 189 * s }} />
      <Image source={images.topBlue} style={{ position: 'absolute', top: 0, right: 0, width: 120 * s, height: 184 * s }} />
      <Image source={images.bottomLight} style={{ position: 'absolute', bottom: 0, left: 0, width: 214 * s, height: 59 * s }} />
      <Image source={images.bottomOrange} style={{ position: 'absolute', bottom: 0, right: 0, width: 282 * s, height: 149 * s }} />
      <Image source={images.bottomBlue} style={{ position: 'absolute', bottom: 0, right: 0, width: 239 * s, height: 149 * s }} />

      {onBack && (
        <Pressable
          onPress={onBack}
          hitSlop={12}
          className="absolute left-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-white"
          style={{ top: 44 * s, elevation: 3 }}
        >
          <Ionicons name="arrow-back" size={22} color="#0F2A6B" />
        </Pressable>
      )}

      {onNext && (
        <Pressable
          onPress={onNext}
          disabled={nextDisabled}
          hitSlop={12}
          className={`absolute right-5 z-10 h-10 w-10 items-center justify-center rounded-full bg-[#1B4FD8] ${nextDisabled ? 'opacity-40' : ''}`}
          style={{ top: 44 * s, elevation: 3 }}
        >
          <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
        </Pressable>
      )}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 24, paddingTop: 50 * s, paddingBottom: 130 * s }}
      >
        <Image source={images.logo} style={{ width: 180 * s, height: 91 * s }} resizeMode="contain" />
        <Image source={illustration} style={{ width: 260 * s, height: 170 * s, marginTop: 6 * s }} resizeMode="contain" />

        <Text className="mt-2 text-center text-[26px] font-bold text-[#0F2A6B]">{title}</Text>
        {!!subtitle && <Text className="mt-1 px-4 text-center text-sm leading-5 text-gray-700">{subtitle}</Text>}

        {children}
      </ScrollView>
    </View>
  );
}
