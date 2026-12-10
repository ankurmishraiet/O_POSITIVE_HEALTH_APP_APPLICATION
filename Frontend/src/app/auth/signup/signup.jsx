import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AuthLayout from '../../../components/auth/AuthLayout';
import {
  AuthInput,
  ChannelPicker,
  OtpFields,
  PasswordInput,
  PrimaryButton,
  TermsCheck,
  isStrongPassword,
  isValidEmail,
  isValidMobile,
} from '../../../components/auth/AuthInput';
import useResendTimer from '../../../hooks/use-resend-timer';
import { request } from '../../../utils/request';
import { saveSession } from '../../../utils/session';

export default function Signup() {
  const router = useRouter();
  const { seconds, start } = useResendTimer();
  const [step, setStep] = useState('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [channel, setChannel] = useState('sms');
  const [otp, setOtp] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);

  const details = { name: name.trim(), email: email.trim(), phone, password, channel, purpose: 'signup' };
  const emailError = email.trim() && !isValidEmail(email) ? 'Sahi email daalo, jaise name@gmail.com' : '';
  const confirmError = confirm && confirm !== password ? 'Dono password same nahi hain' : '';
  const canContinue =
    agreed &&
    name.trim() &&
    isValidEmail(email) &&
    isValidMobile(phone) &&
    isStrongPassword(password) &&
    password === confirm;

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

  const sendOtp = () =>
    run(async () => {
      const data = await request('/auth/otp/send', { method: 'POST', body: details });
      setOtp('');
      setStep('otp');
      start(data.resendAfter);
    });

  const verifyOtp = () =>
    run(async () => {
      const data = await request('/auth/otp/verify', { method: 'POST', body: { ...details, otp } });
      await saveSession(data);
      router.replace('/home');
    });

  const goBack = () => (step === 'otp' ? setStep('details') : router.back());

  return (
    <AuthLayout
      illustration={require('../../../../assets/images/auth-signup.png')}
      title={step === 'otp' ? 'Verify your account' : 'Create Your Account'}
      subtitle={step === 'otp' ? `Enter the code we sent on ${channel === 'sms' ? 'SMS' : 'email'}` : 'Sign up to get started with O Positive Health'}
      onBack={goBack}
    >
      {step === 'details' ? (
        <>
          <AuthInput icon="person-outline" className="mt-5" placeholder="Full name" value={name} onChangeText={setName} />
          <AuthInput
            icon="mail-outline"
            placeholder="Enter email address"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          {!!emailError && <Text className="mt-1 w-full px-1 text-[11px] text-[#D93025]">{emailError}</Text>}
          <AuthInput
            icon="call-outline"
            prefix="+91"
            placeholder="Enter mobile number"
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/\D/g, ''))}
          />
          <PasswordInput placeholder="Create password" value={password} onChangeText={setPassword} />
          <Text className={`mt-1 w-full px-1 text-[11px] ${password && !isStrongPassword(password) ? 'text-[#D93025]' : 'text-gray-500'}`}>
            Kam se kam 8 akshar, letter aur number dono
          </Text>
          <PasswordInput placeholder="Confirm password" value={confirm} onChangeText={setConfirm} />
          {!!confirmError && <Text className="mt-1 w-full px-1 text-[11px] text-[#D93025]">{confirmError}</Text>}
          <ChannelPicker value={channel} onChange={setChannel} />
          <TermsCheck agreed={agreed} onToggle={() => setAgreed(!agreed)} />
          <PrimaryButton label="Next" onPress={sendOtp} loading={loading} disabled={!canContinue} />
        </>
      ) : (
        <>
          <OtpFields
            sentTo={channel === 'sms' ? `+91 ${phone}` : email.trim()}
            otp={otp}
            setOtp={setOtp}
            seconds={seconds}
            onResend={sendOtp}
            onChangeNumber={() => setStep('details')}
          />
          <PrimaryButton label="Verify & Sign Up" onPress={verifyOtp} loading={loading} disabled={otp.length !== 6} />
        </>
      )}

      <View className="mt-4 flex-row">
        <Text className="text-sm text-gray-800">Already have an account? </Text>
        <Pressable onPress={() => router.replace('/auth/login/login')}>
          <Text className="text-sm font-semibold text-[#F28C00] underline">Login</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
