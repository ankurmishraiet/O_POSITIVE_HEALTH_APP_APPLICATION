import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AuthLayout from '../../../components/auth/AuthLayout';
import {
  AuthInput,
  OtpFields,
  PasswordInput,
  PrimaryButton,
  TermsCheck,
  isValidEmail,
  isValidMobile,
} from '../../../components/auth/AuthInput';
import useResendTimer from '../../../hooks/use-resend-timer';
import { request } from '../../../utils/request';
import { saveSession } from '../../../utils/session';

export default function Login() {
  const router = useRouter();
  const { seconds, start } = useResendTimer();
  const [mode, setMode] = useState('otp');
  const [step, setStep] = useState('number');
  const [otpId, setOtpId] = useState('');
  const [otp, setOtp] = useState('');
  const [sentInfo, setSentInfo] = useState({ via: 'sms', sentTo: '' });
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);

  const run = async (task) => {
    try {
      setLoading(true);
      await task();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const finish = async (data) => {
    await saveSession(data);
    router.replace('/home');
  };

  const sendOtp = () =>
    run(async () => {
      const data = await request('/auth/otp/send', {
        method: 'POST',
        body: { identifier: otpId.trim(), purpose: 'login' },
      });
      setOtp('');
      setSentInfo({ via: data.via, sentTo: data.sentTo });
      setStep('otp');
      start(data.resendAfter);
    });

  const verifyOtp = () =>
    run(async () => {
      const data = await request('/auth/otp/verify', {
        method: 'POST',
        body: { identifier: otpId.trim(), otp, purpose: 'login' },
      });
      await finish(data);
    });

  const passwordLogin = () =>
    run(async () => {
      const data = await request('/auth/login', {
        method: 'POST',
        body: { identifier: identifier.trim(), password },
      });
      await finish(data);
    });

  const switchMode = () => {
    setMode(mode === 'otp' ? 'password' : 'otp');
    setStep('number');
  };

  const goBack = () => {
    if (step === 'otp') setStep('number');
    else if (mode === 'password') setMode('otp');
    else router.back();
  };

  const otpValue = otpId.trim();
  const isPhone = /^\d+$/.test(otpValue);
  const canSendOtp = isPhone ? isValidMobile(otpValue) : isValidEmail(otpValue);

  const showBack = step === 'otp' || mode === 'password' || router.canGoBack();

  // Same action as the big button, so the top arrow also moves to the next step
  const next =
    mode === 'password'
      ? { onPress: passwordLogin, disabled: !agreed || !identifier.trim() || !password }
      : step === 'number'
        ? { onPress: sendOtp, disabled: !agreed || !canSendOtp }
        : { onPress: verifyOtp, disabled: otp.length !== 6 };

  return (
    <AuthLayout
      illustration={require('../../../../assets/images/auth-doctor.png')}
      title={step === 'otp' ? 'Verify OTP' : 'Welcome Back'}
      subtitle={step === 'otp' ? `Enter the code we sent on ${sentInfo.via === 'sms' ? 'SMS' : 'email'}` : 'Login to your account'}
      onBack={showBack ? goBack : undefined}
      onNext={next.onPress}
      nextDisabled={next.disabled || loading}
    >
      {mode === 'otp' && step === 'number' && (
        <>
          <AuthInput
            icon="person-outline"
            className="mt-5"
            placeholder="Mobile number or email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={otpId}
            onChangeText={setOtpId}
          />
          <TermsCheck agreed={agreed} onToggle={() => setAgreed(!agreed)} />
          <PrimaryButton label="Get OTP" onPress={sendOtp} loading={loading} disabled={!agreed || !canSendOtp} />
        </>
      )}

      {mode === 'otp' && step === 'otp' && (
        <>
          <OtpFields
            sentTo={sentInfo.sentTo}
            otp={otp}
            setOtp={setOtp}
            seconds={seconds}
            onResend={sendOtp}
            onChangeNumber={() => setStep('number')}
          />
          <PrimaryButton label="Verify & Login" onPress={verifyOtp} loading={loading} disabled={otp.length !== 6} />
        </>
      )}

      {mode === 'password' && (
        <>
          <AuthInput
            icon="person-outline"
            className="mt-5"
            placeholder="Mobile number or email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={identifier}
            onChangeText={setIdentifier}
          />
          <PasswordInput placeholder="Enter password" value={password} onChangeText={setPassword} />
          <TermsCheck agreed={agreed} onToggle={() => setAgreed(!agreed)} />
          <PrimaryButton
            label="Login"
            onPress={passwordLogin}
            loading={loading}
            disabled={!agreed || !identifier.trim() || !password}
          />
          <Pressable className="mt-4" onPress={() => router.push('/auth/forgot/forgot')}>
            <Text className="text-sm font-semibold text-[#1B4FD8]">Forgot Password?</Text>
          </Pressable>
        </>
      )}

      {step === 'number' && (
        <Pressable className="mt-4" onPress={switchMode}>
          <Text className="text-sm font-semibold text-[#1B4FD8]">
            {mode === 'otp' ? 'Login with password instead' : 'Login with OTP instead'}
          </Text>
        </Pressable>
      )}

      <View className="mt-4 flex-row">
        <Text className="text-sm text-gray-800">Don't have an account? </Text>
        <Pressable onPress={() => router.push('/auth/signup/signup')}>
          <Text className="text-sm font-semibold text-[#F28C00] underline">Sign Up</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
