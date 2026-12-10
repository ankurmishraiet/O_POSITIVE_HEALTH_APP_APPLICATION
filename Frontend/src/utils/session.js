import AsyncStorage from '@react-native-async-storage/async-storage';

export const saveSession = async ({ token, user }) => {
  await AsyncStorage.multiSet([
    ['token', token],
    ['user', JSON.stringify(user)],
  ]);
  if (user?.city) await AsyncStorage.setItem('city', user.city);
};

export const getToken = () => AsyncStorage.getItem('token');
