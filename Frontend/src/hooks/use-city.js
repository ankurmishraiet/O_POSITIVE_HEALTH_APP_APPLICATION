import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { request } from '../utils/request';

const DEFAULT_CITY = 'New Delhi';
let currentCity = null;
const listeners = new Set();

const loadCity = async () => {
  if (currentCity === null) currentCity = (await AsyncStorage.getItem('city')) || DEFAULT_CITY;
  return currentCity;
};

// Saves the city on the phone and on the profile (if logged in), and updates every screen using it
export const saveCity = async (city) => {
  currentCity = city;
  listeners.forEach((listener) => listener(city));
  await AsyncStorage.setItem('city', city);
  if (await AsyncStorage.getItem('token')) {
    request('/profile', { method: 'PUT', body: { city }, auth: true }).catch(() => {});
  }
};

export default function useCity() {
  const [city, setCity] = useState(currentCity || DEFAULT_CITY);

  useEffect(() => {
    loadCity().then(setCity);
    listeners.add(setCity);
    return () => listeners.delete(setCity);
  }, []);

  return [city, saveCity];
}
