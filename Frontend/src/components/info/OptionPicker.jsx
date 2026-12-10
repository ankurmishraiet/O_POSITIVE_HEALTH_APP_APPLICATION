import { useMemo, useState } from 'react';
import { FlatList, Image, Modal, Pressable, Text, TextInput, View } from 'react-native';

// Dropdown-style field that opens a searchable list
export default function OptionPicker({ placeholder, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return text ? options.filter((item) => item.toLowerCase().includes(text)) : options;
  }, [options, query]);

  const choose = (item) => {
    onChange(item);
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className="mx-2 mb-3 h-11 flex-row items-center justify-between rounded-xl border-[1.5px] border-[#CFE0F5] bg-white px-3"
      >
        <Text className={`text-sm ${value ? 'text-gray-900' : 'text-gray-500'}`}>{value || placeholder}</Text>
        <Image source={require('../../../assets/images/contact-caret.png')} style={{ width: 10, height: 6 }} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5" style={{ maxHeight: '75%' }}>
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-[#0F1F4D]">{placeholder}</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={10}>
                <Text className="text-base font-bold text-[#0E99C9]">Close</Text>
              </Pressable>
            </View>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search"
              placeholderTextColor="#94A3B8"
              className="mt-3 h-11 rounded-full bg-slate-100 px-4 text-sm text-slate-800"
            />
            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable onPress={() => choose(item)} className="border-b border-slate-100 py-3">
                  <Text className={`text-base ${item === value ? 'font-bold text-[#0E99C9]' : 'text-slate-800'}`}>{item}</Text>
                </Pressable>
              )}
              ListEmptyComponent={<Text className="mt-6 text-center text-slate-500">Kuch nahi mila</Text>}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}
