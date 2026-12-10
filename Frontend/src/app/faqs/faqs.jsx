import { useMemo, useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import InfoScreen, { Accordion } from '../../components/info/InfoScreen';
import usePage from '../../hooks/use-page';

export default function Faqs() {
  const state = usePage('faqs');
  const { page } = state;
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    const list = page?.sections || [];
    return text ? list.filter((item) => `${item.heading} ${item.body}`.toLowerCase().includes(text)) : list;
  }, [page, query]);

  return (
    <InfoScreen title="FAQs" state={state} background="bg-[#F7F8FA]">
      {!!page && (
        <>
          <View className="bg-[#F0F6FC] px-4 pb-6 pt-4">
            <Text className="text-center text-xl font-extrabold text-[#123D83]">{page.title}</Text>
            <View className="mt-1 h-[3px] w-14 self-center bg-[#F28C00]" />

            <View className="mt-5 h-11 flex-row items-center rounded-full border-[1.5px] border-[#CFD8EA] bg-white px-3">
              <Image source={require('../../../assets/images/faq-search.png')} style={{ width: 20, height: 20 }} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                className="ml-2 flex-1 text-sm"
                style={{ outlineStyle: 'none' }}
                placeholder="Search for Condition, Procedure, Symptom etc"
                placeholderTextColor="#6B7280"
              />
            </View>
          </View>

          <Accordion key={query} items={results} />
          {results.length === 0 && (
            <Text className="mx-5 mt-8 text-center text-gray-500">"{query.trim()}" se juda koi sawal nahi mila</Text>
          )}
        </>
      )}
    </InfoScreen>
  );
}
