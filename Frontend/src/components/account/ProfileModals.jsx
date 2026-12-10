import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { isStrongPassword, isValidEmail, isValidMobile } from '../auth/AuthInput';
import { request } from '../../utils/request';

const inputClass = 'mt-2 h-12 rounded-xl border border-[#D5DBE8] bg-white px-4 text-sm text-[#0F2A6B]';

function Sheet({ visible, title, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="rounded-t-3xl bg-[#FAFAFA] px-6 pb-8 pt-6" style={{ maxHeight: '90%' }}>
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-[#0F1F4D]">{title}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Text className="text-base font-bold text-[#0E99C9]">Close</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Label({ children }) {
  return <Text className="mt-4 text-sm font-bold text-[#0F1F4D]">{children}</Text>;
}

function SaveButton({ label, onPress, saving, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={saving || disabled}
      className={`mt-6 h-12 items-center justify-center rounded-full bg-[#0E99C9] ${saving || disabled ? 'opacity-50' : ''}`}
    >
      {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-base font-bold text-white">{label}</Text>}
    </Pressable>
  );
}

export function EditProfileModal({ visible, user, onClose, onSaved }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setForm({ name: user.name || '', email: user.email || '', phone: (user.phone || '').replace(/^\+91/, '') });
    }
  }, [visible, user]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const phoneError = form.phone && !isValidMobile(form.phone) ? 'Please enter a valid 10-digit mobile number' : '';
  const emailError = form.email && !isValidEmail(form.email) ? 'Please enter a valid email' : '';
  const canSave = form.name.trim() && isValidEmail(form.email) && !phoneError;

  const save = async () => {
    try {
      setSaving(true);
      const body = { name: form.name.trim(), email: form.email.trim() };
      if (form.phone) body.phone = form.phone;
      const data = await request('/profile', { method: 'PUT', body, auth: true });
      onSaved(data.user);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet visible={visible} title="Edit Profile" onClose={onClose}>
      <Label>Full name*</Label>
      <TextInput value={form.name} onChangeText={(v) => set('name', v)} placeholder="Full name" className={inputClass} />

      <Label>Email*</Label>
      <TextInput
        value={form.email}
        onChangeText={(v) => set('email', v)}
        placeholder="name@gmail.com"
        keyboardType="email-address"
        autoCapitalize="none"
        className={inputClass}
      />
      {!!emailError && <Text className="mt-1 text-xs text-[#D93025]">{emailError}</Text>}

      <Label>Mobile number</Label>
      <View className="mt-2 h-12 flex-row items-center rounded-xl border border-[#D5DBE8] bg-white px-4">
        <Text className="mr-2 text-sm font-semibold text-[#0F2A6B]">+91</Text>
        <TextInput
          value={form.phone}
          onChangeText={(v) => set('phone', v.replace(/\D/g, ''))}
          placeholder="10 digit mobile number"
          keyboardType="number-pad"
          maxLength={10}
          className="flex-1 text-sm text-[#0F2A6B]"
        />
      </View>
      {!!phoneError && <Text className="mt-1 text-xs text-[#D93025]">{phoneError}</Text>}
      <Text className="mt-1 text-xs text-gray-500">After adding your mobile number you can log in with it using OTP</Text>

      <SaveButton label="Save Changes" onPress={save} saving={saving} disabled={!canSave} />
    </Sheet>
  );
}

export function PasswordModal({ visible, hasPassword, onClose, onSaved }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrent('');
      setNext('');
      setConfirm('');
    }
  }, [visible]);

  const canSave = (!hasPassword || current) && isStrongPassword(next) && next === confirm;

  const save = async () => {
    try {
      setSaving(true);
      const data = await request('/profile/password', {
        method: 'PUT',
        body: { currentPassword: current, newPassword: next },
        auth: true,
      });
      alert(data.message);
      onSaved();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet visible={visible} title={hasPassword ? 'Change Password' : 'Set Password'} onClose={onClose}>
      {hasPassword && (
        <>
          <Label>Current password*</Label>
          <TextInput value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" className={inputClass} />
        </>
      )}
      <Label>New password*</Label>
      <TextInput value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" className={inputClass} />
      <Text className={`mt-1 text-xs ${next && !isStrongPassword(next) ? 'text-[#D93025]' : 'text-gray-500'}`}>
        At least 8 characters, with letters and numbers
      </Text>
      <Label>Confirm new password*</Label>
      <TextInput value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" className={inputClass} />
      {!!confirm && confirm !== next && <Text className="mt-1 text-xs text-[#D93025]">Passwords do not match</Text>}

      <SaveButton label="Save Password" onPress={save} saving={saving} disabled={!canSave} />
    </Sheet>
  );
}
