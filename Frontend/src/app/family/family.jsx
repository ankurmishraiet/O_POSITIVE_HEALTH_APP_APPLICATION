import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { request } from '../../utils/request';

const relations = ['Husband', 'Wife', 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'];
const genders = [
  { label: 'Male', value: 'M' },
  { label: 'Female', value: 'F' },
  { label: 'Other', value: 'O' },
];
const genderLabel = Object.fromEntries(genders.map((g) => [g.value, g.label]));
const emptyForm = { name: '', relation: '', dob: '', mobile: '', gender: '' };

const pad = (value) => String(value).padStart(2, '0');

// "2001-05-14T..." -> "14/05/2001"
const toDisplayDate = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
};

// Types slashes automatically while the user enters DDMMYYYY
const formatDobInput = (text) => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
};

// "14/05/2001" -> "2001-05-14", or null if the date is not real or is in the future
const toIsoDate = (text) => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [, dd, mm, yyyy] = match.map(Number);
  const date = new Date(yyyy, mm - 1, dd);
  const valid = date.getFullYear() === yyyy && date.getMonth() === mm - 1 && date.getDate() === dd;
  return valid && date <= new Date() ? `${yyyy}-${pad(mm)}-${pad(dd)}` : null;
};

function Field({ label, children }) {
  return (
    <>
      <Text className="mt-5 text-xl font-bold text-[#0F1F4D]">{label}</Text>
      {children}
    </>
  );
}

function Chips({ items, value, onChange }) {
  return (
    <View className="mt-2 flex-row flex-wrap">
      {items.map((item) => {
        const key = item.value || item;
        const active = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            className={`mb-2 mr-2 rounded-full px-4 py-2 ${active ? 'bg-[#0E99C9]' : 'border border-[#6B7280] bg-white'}`}
          >
            <Text className={active ? 'text-white' : 'text-[#111111]'}>{item.label || item}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const inputClass = 'mt-2 h-14 rounded-full border border-[#6B7280] bg-white px-5 text-base text-[#111111]';

export default function Family() {
  const router = useRouter();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    request('/family', { auth: true })
      .then(setMembers)
      .catch((err) => alert(err.message))
      .finally(() => setLoading(false));
  }, []);

  const openForm = (member) => {
    setEditId(member?._id || null);
    setForm(
      member
        ? {
            name: member.name,
            relation: member.relation,
            dob: toDisplayDate(member.dob),
            mobile: member.mobile || '',
            gender: member.gender,
          }
        : emptyForm
    );
    setShowForm(true);
  };

  const validate = () => {
    if (!form.name.trim()) return 'Please enter a name';
    if (!form.relation) return 'Please select a relation';
    if (!toIsoDate(form.dob)) return 'Please enter a valid date of birth (DD/MM/YYYY)';
    if (form.mobile && !/^[6-9]\d{9}$/.test(form.mobile)) return 'Please enter a valid 10-digit mobile number';
    if (!form.gender) return 'Please select gender';
    return null;
  };

  const saveMember = async () => {
    const error = validate();
    if (error) {
      alert(error);
      return;
    }
    try {
      setSaving(true);
      const body = { ...form, name: form.name.trim(), dob: toIsoDate(form.dob) };
      const saved = await request(editId ? `/family/${editId}` : '/family', {
        method: editId ? 'PUT' : 'POST',
        body,
        auth: true,
      });
      setMembers((prev) => (editId ? prev.map((item) => (item._id === editId ? saved : item)) : [saved, ...prev]));
      setShowForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeMember = (member) => {
    Alert.alert('Remove member', `Remove ${member.name} from your family?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await request(`/family/${member._id}`, { method: 'DELETE', auth: true });
            setMembers((prev) => prev.filter((item) => item._id !== member._id));
          } catch (err) {
            alert(err.message);
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-[#F7F8FA]">
      <View className="flex-row items-center bg-white px-4 pb-4 pt-12" style={{ elevation: 3 }}>
        <Pressable onPress={() => router.back()} className="p-2">
          <Image source={require('../../../assets/images/arrow-back.png')} style={{ width: 22, height: 22 }} resizeMode="contain" />
        </Pressable>
        <Text className="ml-4 text-xl font-bold text-[#111111]">My Family</Text>
      </View>

      {loading ? (
        <ActivityIndicator className="mt-10" color="#0E99C9" />
      ) : (
        <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
          <Text className="mt-6 text-2xl font-bold text-[#111111]">Members ({members.length})</Text>

          {members.length === 0 && (
            <Text className="mt-10 text-center text-base text-gray-500">No members yet. Add one below.</Text>
          )}

          {members.map((item) => (
            <View key={item._id} className="mt-4 flex-row items-center rounded-2xl bg-white p-4" style={{ elevation: 2 }}>
              <View className="items-center">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-[#0E99C9]">
                  <Text className="text-2xl font-bold text-white">{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View className="mt-2 rounded-full bg-[#E6F3FB] px-3 py-1">
                  <Text className="text-[11px] font-bold uppercase text-[#111111]">{item.relation}</Text>
                </View>
              </View>

              <View className="ml-4 flex-1">
                <Text className="text-lg font-bold text-[#111111]">{item.name}</Text>
                <Text className="mt-1 text-sm text-gray-500">
                  {item.dob ? `DOB: ${toDisplayDate(item.dob)}  ·  ` : ''}Age: {item.age ?? '-'}  ·  {genderLabel[item.gender] || item.gender}
                </Text>
                {!!item.mobile && <Text className="mt-1 text-sm text-gray-500">Mobile: +91 {item.mobile}</Text>}
              </View>

              <View className="items-end">
                <Pressable onPress={() => openForm(item)} className="p-2">
                  <Text className="text-xs font-bold text-[#0E99C9]">Edit</Text>
                </Pressable>
                <Pressable onPress={() => removeMember(item)} className="p-2">
                  <Text className="text-xs font-bold text-[#D93025]">Remove</Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View className="h-32" />
        </ScrollView>
      )}

      <View className="absolute bottom-0 left-0 right-0 bg-white px-4 pb-6 pt-3">
        <Pressable onPress={() => openForm(null)} className="h-14 items-center justify-center rounded-full bg-[#0E99C9]">
          <Text className="text-lg font-bold text-white">+ Add New Member</Text>
        </Pressable>
      </View>

      <Modal visible={showForm} transparent animationType="slide" onRequestClose={() => setShowForm(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View className="rounded-t-3xl bg-[#FAFAFA] px-6 pb-8 pt-6" style={{ maxHeight: '90%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View className="flex-row items-center justify-between">
                <Text className="text-2xl font-bold text-[#0F1F4D]">{editId ? 'Edit Member' : 'Add Member'}</Text>
                <Pressable onPress={() => setShowForm(false)} className="h-9 w-9 items-center justify-center rounded-full bg-[#0E99C9]">
                  <Text className="text-base font-bold text-white">X</Text>
                </Pressable>
              </View>

              <Field label="Name*">
                <TextInput value={form.name} onChangeText={(v) => setField('name', v)} placeholder="Enter name" className={inputClass} />
              </Field>

              <Field label="Relation*">
                <Chips items={relations} value={form.relation} onChange={(v) => setField('relation', v)} />
              </Field>

              <Field label="Date of Birth*">
                <TextInput
                  value={form.dob}
                  onChangeText={(v) => setField('dob', formatDobInput(v))}
                  placeholder="DD/MM/YYYY"
                  keyboardType="number-pad"
                  maxLength={10}
                  className={inputClass}
                />
              </Field>

              <Field label="Mobile Number">
                <TextInput
                  value={form.mobile}
                  onChangeText={(v) => setField('mobile', v.replace(/\D/g, ''))}
                  placeholder="10 digit mobile number"
                  keyboardType="number-pad"
                  maxLength={10}
                  className={inputClass}
                />
              </Field>

              <Field label="Gender*">
                <Chips items={genders} value={form.gender} onChange={(v) => setField('gender', v)} />
              </Field>

              <Pressable
                onPress={saveMember}
                disabled={saving}
                className={`mt-8 h-14 items-center justify-center rounded-full bg-[#0E99C9] ${saving ? 'opacity-50' : ''}`}
              >
                <Text className="text-lg font-bold text-white">
                  {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Member'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
