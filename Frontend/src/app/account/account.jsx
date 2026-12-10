import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EditProfileModal, PasswordModal } from '../../components/account/ProfileModals';
import { request } from '../../utils/request';

const rows = [
  { label: 'My Family', icon: require('../../../assets/images/acc-family.png'), route: '/family/family' },
  { label: 'My Health Records', icon: require('../../../assets/images/acc-records.png'), route: '/records/records' },
  { label: 'My Appointments', icon: require('../../../assets/images/acc-appointments.png'), route: '/appointments/appointments' },
  { label: 'Help', icon: require('../../../assets/images/acc-help.png'), route: '/help/help' },
  { label: 'Rate Us', icon: require('../../../assets/images/acc-rate.png'), route: '/rate/rate' },
  { label: 'Refer Family / Friends', icon: require('../../../assets/images/acc-refer.png'), route: '/refer/refer' },
  { label: 'FAQs', icon: require('../../../assets/images/acc-faqs.png'), space: true, route: '/faqs/faqs' },
  { label: 'About Us', icon: require('../../../assets/images/acc-about.png'), route: '/about/about' },
  { label: 'Contact Us', icon: require('../../../assets/images/acc-contact.png'), route: '/contact/contact' },
  { label: 'Terms and Conditions', icon: require('../../../assets/images/acc-terms.png'), route: '/terms/terms' },
  { label: 'Privacy Policy', icon: require('../../../assets/images/acc-privacy.png'), route: '/privacy/privacy' },
];

export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [modal, setModal] = useState('');

  // Reload every time the tab opens, so login/logout elsewhere shows up here
  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const saved = await AsyncStorage.getItem('user');
        setUser(saved ? JSON.parse(saved) : null);
        if (!(await AsyncStorage.getItem('token'))) return;
        try {
          const fresh = await request('/profile', { auth: true });
          setUser(fresh);
          await AsyncStorage.setItem('user', JSON.stringify(fresh));
        } catch (err) {
          // Offline: keep showing the saved user
        }
      };
      loadUser();
    }, [])
  );

  const onProfileSaved = async (updated) => {
    const next = { ...user, ...updated };
    setUser(next);
    await AsyncStorage.setItem('user', JSON.stringify(next));
    setModal('');
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    setUser(null);
    router.replace('/auth/login/login');
  };

  const title = user ? user.name || user.email : 'Guest';
  const phone = user?.phone ? user.phone.replace(/^\+91/, '+91 ') : '';

  return (
    <View className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        <View className="px-6 pb-2 pt-12">
          <Text className="text-2xl font-extrabold text-[#0F1F4D]">{title}</Text>
          {!!user && (
            <>
              {!!user.name && <Text className="mt-1 text-sm text-gray-500">{user.email}</Text>}
              {phone ? (
                <Text className="mt-1 text-sm text-gray-500">{phone}</Text>
              ) : (
                <Pressable onPress={() => setModal('profile')}>
                  <Text className="mt-1 text-sm font-semibold text-[#D93025]">No mobile number added. Add it now</Text>
                </Pressable>
              )}
              <View className="mt-3 flex-row">
                <Pressable onPress={() => setModal('profile')} className="mr-3 rounded-full bg-[#0E99C9] px-4 py-2">
                  <Text className="text-xs font-bold text-white">Edit Profile</Text>
                </Pressable>
                <Pressable onPress={() => setModal('password')} className="rounded-full border border-[#0E99C9] px-4 py-2">
                  <Text className="text-xs font-bold text-[#0E99C9]">{user.hasPassword === false ? 'Set Password' : 'Change Password'}</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>

        {rows.map((row) => (
          <Pressable
            key={row.label}
            onPress={() => router.push(row.route)}
            className="h-12 flex-row items-center border-b border-[#E6EAEE] px-6"
            style={{ marginTop: row.space ? 12 : 0 }}
          >
            <Image source={row.icon} style={{ width: 28, height: 28 }} />
            <Text className="ml-4 flex-1 text-sm font-extrabold text-[#111111]">{row.label}</Text>
            <Image source={require('../../../assets/images/acc-chevron.png')} style={{ width: 10, height: 14 }} />
          </Pressable>
        ))}

        {user ? (
          <Pressable onPress={logout} className="h-12 flex-row items-center border-b border-[#E6EAEE] px-6">
            <Text className="flex-1 text-sm font-extrabold text-[#D93025]">Logout</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push('/auth/login/login')} className="h-12 flex-row items-center border-b border-[#E6EAEE] px-6">
            <Text className="flex-1 text-sm font-extrabold text-[#0E99C9]">Login / Sign Up</Text>
          </Pressable>
        )}

        <View className="mt-4 h-12 items-center justify-center bg-[#F1F5F9]">
          <Text className="text-xs text-gray-500">© O Positive Health, All rights reserved</Text>
        </View>
      </ScrollView>

      <EditProfileModal visible={modal === 'profile'} user={user} onClose={() => setModal('')} onSaved={onProfileSaved} />
      <PasswordModal
        visible={modal === 'password'}
        hasPassword={user?.hasPassword !== false}
        onClose={() => setModal('')}
        onSaved={() => {
          setModal('');
          setUser((prev) => ({ ...prev, hasPassword: true }));
        }}
      />
    </View>
  );
}
