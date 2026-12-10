
import React from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import OnboardingArrows from "../../../components/onboarding/OnboardingArrows";

export default function Doctors() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="flex-1 overflow-hidden bg-white">
        <OnboardingArrows next="/onboarding/surgery" />

        {/* Background Vectors */}

        <Image
          source={require("../../../../assets/images/Vector.png")}
          resizeMode="stretch"
          className="absolute right-0 top-0 h-[125px] w-[105px]"
        />

        <Image
          source={require("../../../../assets/images/Vector-1.png")}
          resizeMode="stretch"
          className="absolute right-0 top-0 h-[190px] w-[105px]"
        />

        <Image
          source={require("../../../../assets/images/Vector-2.png")}
          resizeMode="stretch"
          className="absolute bottom-0 left-0 h-[55px] w-full"
        />

        <Image
          source={require("../../../../assets/images/Vector-3.png")}
          resizeMode="stretch"
          className="absolute bottom-0 right-0 h-[90px] w-[125px]"
        />

        <Image
          source={require("../../../../assets/images/Vector4.png")}
          resizeMode="stretch"
          className="absolute bottom-0 right-0 h-[150px] w-[240px]"
        />

        {/* Main Content */}

        <View
          className="flex-1 justify-center gap-4"
          style={{ paddingBottom: 24 }}
        >

          {/* Brand Logo */}

          <View className="items-center">
            <Image
              source={require("../../../../assets/images/logo-spaced.png")}
              resizeMode="contain"
              style={{ width: 600, height: 100 }}
            />

           
          </View>

          {/* Doctors Hero Image */}

          {/* Hero image */}
<View className="mx-6 mt-6 h-[190px] items-center justify-center">
  <Image
    source={require("../../../../assets/images/Heart.jpeg")}
    resizeMode="contain"
    style={{
      width: "100%",
      height: "100%",
    }}
  />
</View>

          {/* Heading */}

          <View className="mt-6 items-center px-5">
            <Text className="text-center text-[20px] font-extrabold leading-7 text-blue-950">
              Consult Top Doctors{"\n"}
              Anytime, Anywhere
            </Text>

            <Text className="mt-2 text-center text-[13px] leading-5 text-gray-600">
              Get expert medical advice,{"\n"}
              second opinions and treatment{"\n"}
              guidance from specialists.
            </Text>
          </View>

          {/* Pagination Dots */}

          <View className="mt-6 flex-row items-center justify-center">
            <View className="mx-1 h-2 w-2 rounded-full bg-blue-200" />

            <View className="mx-1 h-2.5 w-5 rounded-full bg-blue-700" />

            <View className="mx-1 h-2 w-2 rounded-full bg-blue-200" />
          </View>

          {/* Next Button */}

          <View className="mt-6 px-6">
            <Pressable
              onPress={() => router.push("/onboarding/surgery")}
              className="h-12 flex-row items-center justify-center rounded-full bg-blue-700 active:bg-blue-800"
            >
              <Text className="mr-3 text-[15px] font-bold text-white">
                Next
              </Text>

              <Text className="text-xl font-bold text-white">
                ➜
              </Text>
            </Pressable>
          </View>

        </View>
      </View>
    </SafeAreaView>
  );
}






