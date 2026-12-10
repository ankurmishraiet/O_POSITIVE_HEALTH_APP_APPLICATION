import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function AuthInput({ icon, prefix, right, className = 'mt-3', ...props }) {
  return (
    <View className={`h-12 w-full flex-row items-center rounded-xl border border-[#D5DBE8] bg-white px-3 ${className}`}>
      <Ionicons name={icon} size={20} color="#6B7280" />
      {!!prefix && <Text className="ml-3 text-sm font-semibold text-[#0F2A6B]">{prefix}</Text>}
      <TextInput
        className="h-full flex-1 px-3 text-sm text-[#0F2A6B]"
        placeholderTextColor="#9AA3B5"
        style={{ outlineStyle: 'none' }}
        {...props}
      />
      {right}
    </View>
  );
}

export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <AuthInput
      icon="lock-closed-outline"
      secureTextEntry={!visible}
      autoCapitalize="none"
      right={
        <Pressable onPress={() => setVisible(!visible)} hitSlop={8}>
          <Ionicons name={visible ? 'eye-outline' : 'eye-off-outline'} size={20} color="#6B7280" />
        </Pressable>
      }
      {...props}
    />
  );
}

export function PrimaryButton({ label, onPress, disabled, loading }) {
  const blocked = disabled || loading;
  return (
    <Pressable
      disabled={blocked}
      onPress={onPress}
      className={`mt-5 h-12 w-full flex-row items-center justify-center rounded-full bg-[#1B4FD8] ${blocked ? 'opacity-50' : ''}`}
    >
      <Text className="mr-2 text-base font-bold text-white">{loading ? 'Please wait...' : label}</Text>
      {!loading && <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />}
    </Pressable>
  );
}

export function TermsCheck({ agreed, onToggle }) {
  return (
    <Pressable className="mt-4 w-full flex-row items-start" onPress={onToggle}>
      <View
        className={`mr-2 mt-0.5 h-4 w-4 items-center justify-center rounded ${
          agreed ? 'bg-[#1B4FD8]' : 'border border-[#9AA3B5] bg-white'
        }`}
      >
        {agreed && <Text className="text-[10px] font-bold text-white">✓</Text>}
      </View>
      <Text className="flex-1 text-[11px] leading-4 text-gray-700">
        I agree to the <Text className="text-[#F28C00] underline">T&Cs</Text> and{' '}
        <Text className="text-[#F28C00] underline">Privacy Policy</Text> of O Positive Health
      </Text>
    </Pressable>
  );
}

export function OtpFields({ sentTo, otp, setOtp, seconds, onResend, onChangeNumber }) {
  return (
    <>
      <View className="mt-4 w-full flex-row items-center justify-center">
        <Text className="text-sm text-gray-700" numberOfLines={1}>OTP sent to {sentTo} </Text>
        <Pressable onPress={onChangeNumber} hitSlop={8}>
          <Text className="text-sm font-semibold text-[#1B4FD8]">Change</Text>
        </Pressable>
      </View>

      <AuthInput
        icon="key-outline"
        className="mt-4"
        placeholder="Enter 6-digit OTP"
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        value={otp}
        onChangeText={(text) => setOtp(text.replace(/\D/g, ''))}
      />

      <View className="mt-4 flex-row">
        <Text className="text-sm text-gray-800">Didn't get it? </Text>
        {seconds > 0 ? (
          <Text className="text-sm text-gray-500">Resend in {seconds}s</Text>
        ) : (
          <Pressable onPress={onResend}>
            <Text className="text-sm font-semibold text-[#F28C00] underline">Resend OTP</Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

export const isValidMobile = (value) => /^[6-9]\d{9}$/.test(value);
export function ChannelPicker({ value, onChange }) {
  const options = [
    { key: 'sms', label: 'SMS on mobile', icon: 'chatbox-ellipses-outline' },
    { key: 'email', label: 'Email', icon: 'mail-outline' },
  ];
  return (
    <View className="mt-4 w-full">
      <Text className="mb-2 text-sm font-semibold text-[#0F2A6B]">Send verification OTP on</Text>
      <View className="flex-row">
        {options.map((option) => {
          const active = value === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => onChange(option.key)}
              className={`mr-2 flex-1 flex-row items-center justify-center rounded-xl border py-3 ${
                active ? 'border-[#1B4FD8] bg-[#EAF0FF]' : 'border-[#D5DBE8] bg-white'
              }`}
            >
              <Ionicons name={option.icon} size={18} color={active ? '#1B4FD8' : '#6B7280'} />
              <Text className={`ml-2 text-sm font-semibold ${active ? 'text-[#1B4FD8]' : 'text-gray-600'}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const isStrongPassword = (value) => value.length >= 8 && /[A-Za-z]/.test(value) && /[0-9]/.test(value);
export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value.trim());
