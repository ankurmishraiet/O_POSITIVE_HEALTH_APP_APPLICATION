import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { request } from '../../utils/request';

export default function CityPicker({ visible, current, onSelect, onClose }) {
  const [cities, setCities] = useState([]);
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setQuery('');
    request('/cities')
      .then(setCities)
      .catch(() => setCities([]));
  }, [visible]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const list = text ? cities.filter((city) => city.toLowerCase().includes(text)) : cities;
    const typed = query.trim();
    return typed && !list.some((city) => city.toLowerCase() === text) ? [typed, ...list] : list;
  }, [cities, query]);

  const useMyLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Location permission is needed. You can also choose a city from the list.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync(coords);
      const city = place?.city || place?.subregion || place?.district;
      if (!city) {
        alert('Could not detect your city. Please choose from the list.');
        return;
      }
      onSelect(city);
    } catch (err) {
      alert('Could not get your location. Please choose from the list.');
    } finally {
      setLocating(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5" style={{ maxHeight: '80%' }}>
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-[#0F1F4D]">Select city</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <MaterialCommunityIcons name="close" size={24} color="#172554" />
            </Pressable>
          </View>

          <Pressable
            onPress={useMyLocation}
            disabled={locating}
            className="mt-4 flex-row items-center rounded-xl border border-[#0796D2] px-4 py-3"
          >
            {locating ? (
              <ActivityIndicator color="#0796D2" />
            ) : (
              <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#0796D2" />
            )}
            <Text className="ml-3 text-sm font-bold text-[#0796D2]">
              {locating ? 'Finding your location...' : 'Use my current location'}
            </Text>
          </Pressable>

          <View className="mt-3 h-11 flex-row items-center rounded-full bg-slate-100 px-3">
            <MaterialCommunityIcons name="magnify" size={20} color="#64748b" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search city"
              placeholderTextColor="#64748b"
              className="ml-2 flex-1 text-sm text-slate-800"
            />
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item}
            keyboardShouldPersistTaps="handled"
            className="mt-2"
            renderItem={({ item }) => (
              <Pressable onPress={() => onSelect(item)} className="flex-row items-center justify-between border-b border-slate-100 py-3">
                <Text className={`text-base ${item === current ? 'font-bold text-[#0796D2]' : 'text-slate-800'}`}>{item}</Text>
                {item === current && <MaterialCommunityIcons name="check" size={20} color="#0796D2" />}
              </Pressable>
            )}
            ListEmptyComponent={<Text className="mt-6 text-center text-slate-500">No city found</Text>}
          />
        </View>
      </View>
    </Modal>
  );
}
