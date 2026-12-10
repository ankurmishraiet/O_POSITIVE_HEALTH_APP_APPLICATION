import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AuthLayout from '../../../components/auth/AuthLayout';
import { AuthInput, PasswordInput, PrimaryButton, isStrongPassword } from '../../../components/auth/AuthInput';
import useResendTimer from '../../../hooks/use-resend-timer';
import { request } from '../../../utils/request';

const RESEND_SECONDS = 30;

export default function Verifyotp() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const { seconds, start } = useResendTimer();
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    start(RESEND_SECONDS);
  }, []);

  const confirmError = confirm && confirm !== newPassword ? 'Passwords do not match' : '';
  const canReset = otp.length === 6 && isStrongPassword(newPassword) && newPassword === confirm;

  const resetPassword = async () => {
    try {
      setLoading(true);
      const data = await request('/auth/reset-password', { method: 'POST', body: { email, otp, newPassword } });
      alert(data.message);
      router.replace('/auth/login/login');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    try {
      const data = await request('/auth/forgot-password', { method: 'POST', body: { email } });
      alert(data.message);
      start(RESEND_SECONDS);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <AuthLayout
      illustration={require('../../../../assets/images/auth-lock.png')}
      title="Check your email"
      subtitle={`We sent a 6-digit OTP to ${email}`}
      onBack={() => router.back()}
      onNext={resetPassword}
      nextDisabled={!canReset || loading}
    >
      <AuthInput
        icon="key-outline"
        className="mt-5"
        placeholder="Enter 6-digit OTP"
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={(text) => setOtp(text.replace(/\D/g, ''))}
      />
      <PasswordInput placeholder="New password" value={newPassword} onChangeText={setNewPassword} />
      <Text className={`mt-1 w-full px-1 text-[11px] ${newPassword && !isStrongPassword(newPassword) ? 'text-[#D93025]' : 'text-gray-500'}`}>
        At least 8 characters, with letters and numbers
      </Text>
      <PasswordInput placeholder="Confirm password" value={confirm} onChangeText={setConfirm} />
      {!!confirmError && <Text className="mt-1 w-full px-1 text-[11px] text-[#D93025]">{confirmError}</Text>}

      <PrimaryButton label="Reset Password" onPress={resetPassword} loading={loading} disabled={!canReset} />

      <View className="mt-5 flex-row">
        <Text className="text-sm text-gray-800">Didn't get it? </Text>
        {seconds > 0 ? (
          <Text className="text-sm text-gray-500">Resend in {seconds}s</Text>
        ) : (
          <Pressable onPress={resendOtp}>
            <Text className="text-sm font-semibold text-[#F28C00] underline">Resend OTP</Text>
          </Pressable>
        )}
      </View>
    </AuthLayout>
  );
}
