import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, Text, TextInput, View } from 'react-native';
import InfoScreen from '../../components/info/InfoScreen';
import OptionPicker from '../../components/info/OptionPicker';
import useCity from '../../hooks/use-city';
import usePage from '../../hooks/use-page';
import { request } from '../../utils/request';

const TYPES = ['Patient', 'Doctor', 'Clinic/Hospital'];

const openLink = (url) => Linking.openURL(url).catch(() => alert('Could not open this on your phone'));

function InfoRow({ icon, label, value, onPress }) {
  if (!value) return null;
  return (
    <Pressable onPress={onPress} disabled={!onPress} className="mt-4 flex-row">
      <Image source={icon} style={{ width: 18, height: 18 }} />
      <Text className="ml-3 flex-1 text-sm text-gray-800">
        {label}
        <Text className={onPress ? 'text-[#0E8FB8]' : 'text-gray-800'}>{value}</Text>
      </Text>
    </Pressable>
  );
}

export default function Contact() {
  const state = usePage('contact');
  const { page } = state;
  const [myCity] = useCity();
  const [type, setType] = useState('Patient');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [speciality, setSpeciality] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [options, setOptions] = useState({ specialities: [], cities: [] });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([request('/specialities'), request('/cities')])
      .then(([specialities, cities]) => setOptions({ specialities, cities }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!city && myCity) setCity(myCity);
  }, [myCity]);

  const submit = async () => {
    if (!name.trim()) return alert('Please enter a name');
    if (!/^[6-9]\d{9}$/.test(mobile)) return alert('Please enter a valid 10-digit mobile number');

    try {
      setSending(true);
      const data = await request('/contact', {
        method: 'POST',
        body: { type, name: name.trim(), mobile, speciality, city, message: message.trim() },
      });
      alert(data.message);
      setName('');
      setMobile('');
      setSpeciality('');
      setMessage('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(false);
    }
  };

  const phoneDigits = String(page?.phone || '').replace(/\D/g, '');

  return (
    <InfoScreen title="Contact Us" state={state}>
      {!!page && (
        <View className="bg-[#F4F7FD] px-5 pb-6 pt-5">
          <Text className="text-base font-extrabold text-[#123D83]">{page.title}</Text>
          {!!page.intro && <Text className="mt-3 text-sm leading-6 text-gray-800">{page.intro}</Text>}

          <InfoRow
            icon={require('../../../assets/images/contact-phone.png')}
            label="Call us : "
            value={page.phone}
            onPress={() => openLink(`tel:+${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}`)}
          />
          <InfoRow
            icon={require('../../../assets/images/contact-mail.png')}
            label="Mail us : "
            value={page.email}
            onPress={() => openLink(`mailto:${page.email}`)}
          />
          <InfoRow icon={require('../../../assets/images/contact-pin.png')} label="" value={page.address} />
        </View>
      )}

      <View className="mx-2 -mt-1 rounded-[20px] bg-[#EAF2FF] p-3">
        <View className="mb-4 flex-row">
          {TYPES.map((item) => (
            <Pressable
              key={item}
              onPress={() => setType(item)}
              className={`mr-2 h-10 flex-1 items-center justify-center rounded-xl ${type === item ? 'bg-white' : 'bg-[#E9ECF2]'}`}
            >
              <Text className={type === item ? 'text-xs font-extrabold text-[#123D83]' : 'text-xs font-semibold text-gray-500'}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mx-2 mb-3 h-11 justify-center rounded-xl border-[1.5px] border-[#CFE0F5] bg-white px-3">
          <TextInput
            value={name}
            onChangeText={setName}
            className="text-sm"
            style={{ outlineStyle: 'none' }}
            placeholder={type === 'Clinic/Hospital' ? 'Clinic / hospital name*' : 'Enter your name*'}
            placeholderTextColor="#6B7280"
          />
        </View>

        <View className="mx-2 mb-3 h-11 flex-row items-center rounded-xl border-[1.5px] border-[#CFE0F5] bg-white px-3">
          <Text className="mr-3 rounded-lg bg-[#EEF3FB] px-2 py-1 text-xs font-extrabold text-[#123D83]">+91</Text>
          <TextInput
            value={mobile}
            onChangeText={(text) => setMobile(text.replace(/\D/g, ''))}
            maxLength={10}
            className="flex-1 text-sm"
            style={{ outlineStyle: 'none' }}
            placeholder="Enter your mobile number*"
            placeholderTextColor="#6B7280"
            keyboardType="number-pad"
          />
        </View>

        <OptionPicker placeholder="Select Speciality" value={speciality} options={options.specialities} onChange={setSpeciality} />
        <OptionPicker placeholder="Select City" value={city} options={options.cities} onChange={setCity} />

        <View className="mx-2 mb-3 rounded-xl border-[1.5px] border-[#CFE0F5] bg-white px-3 py-2">
          <TextInput
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={1000}
            className="min-h-[60px] text-sm"
            style={{ outlineStyle: 'none', textAlignVertical: 'top' }}
            placeholder="Message (optional)"
            placeholderTextColor="#6B7280"
          />
        </View>

        <Pressable onPress={submit} disabled={sending} className="mx-2 mt-1 h-11 items-center justify-center">
          <Image
            source={require('../../../assets/images/button-blue.png')}
            style={{ position: 'absolute', width: '100%', height: 44, borderRadius: 22 }}
          />
          {sending ? <ActivityIndicator color="#FFFFFF" /> : <Text className="font-extrabold text-white">SUBMIT</Text>}
        </Pressable>

        <Text className="mt-3 px-3 text-xs text-gray-700">
          *By proceeding, you agree to our <Text className="font-extrabold text-[#0F1F4D]">terms and conditions</Text>
        </Text>
      </View>
    </InfoScreen>
  );
}
