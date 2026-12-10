import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AuthLayout from '../../../components/auth/AuthLayout';
import { AuthInput, PrimaryButton, isValidEmail } from '../../../components/auth/AuthInput';
import { request } from '../../../utils/request';

export default function Forgot() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const canSend = isValidEmail(email) && !loading;

  const sendOtp = async () => {
    try {
      setLoading(true);
      await request('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      router.push({ pathname: '/auth/verify-otp/Verifyotp', params: { email: email.trim() } });
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      illustration={require('../../../../assets/images/auth-lock.png')}
      title="Forgot Password?"
      subtitle="No worries! Enter your email and we'll send you an OTP to reset your password."
      onBack={() => router.back()}
      onNext={sendOtp}
      nextDisabled={!canSend}
    >
      <AuthInput
        icon="mail-outline"
        className="mt-5"
        placeholder="Enter email address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <PrimaryButton label="Send OTP" onPress={sendOtp} loading={loading} disabled={!isValidEmail(email)} />

      <View className="mt-4 flex-row">
        <Text className="text-sm text-gray-800">Remember your password? </Text>
        <Pressable onPress={() => router.replace('/auth/login/login')}>
          <Text className="text-sm font-semibold text-[#F28C00] underline">Login</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
