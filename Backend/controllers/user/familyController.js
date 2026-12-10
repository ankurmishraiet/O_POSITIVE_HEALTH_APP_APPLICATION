const FamilyMember = require('../../models/user/familyMemberModel');

const RELATIONS = ['Husband', 'Wife', 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'];
const GENDERS = ['M', 'F', 'O'];

const ageFromDob = (dob) => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  return beforeBirthday ? age - 1 : age;
};

// Returns { data } with clean values, or { error }
const parseMember = ({ name, relation, dob, mobile, gender }) => {
  if (!name || !name.trim()) return { error: 'Please enter a name' };
  if (!RELATIONS.includes(relation)) return { error: 'Please select a relation' };
  if (!GENDERS.includes(gender)) return { error: 'Please select gender' };

  const birthDate = new Date(dob);
  if (!dob || Number.isNaN(birthDate.getTime())) return { error: 'Please enter a valid date of birth' };
  if (birthDate > new Date()) return { error: 'Date of birth cannot be in the future' };

  const age = ageFromDob(birthDate);
  if (age > 120) return { error: 'Please enter a valid date of birth' };

  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  if (cleanMobile && !/^[6-9]\d{9}$/.test(cleanMobile)) {
    return { error: 'Please enter a valid 10-digit mobile number' };
  }

  return {
    data: { name: name.trim(), relation, gender, dob: birthDate, age, mobile: cleanMobile },
  };
};

const getMembers = async (req, res) => {
  try {
    const members = await FamilyMember.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const addMember = async (req, res) => {
  try {
    const { data, error } = parseMember(req.body);
    if (error) return res.status(400).json({ message: error });

    const member = await FamilyMember.create({ ...data, user: req.user._id });
    res.status(201).json(member);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateMember = async (req, res) => {
  try {
    const { data, error } = parseMember(req.body);
    if (error) return res.status(400).json({ message: error });

    const member = await FamilyMember.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      data,
      { returnDocument: 'after' }
    );
    if (!member) return res.status(404).json({ message: 'Member not found' });

    res.json(member);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteMember = async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!member) return res.status(404).json({ message: 'Member not found' });

    res.json({ message: 'Member hata diya' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMembers, addMember, updateMember, deleteMember };
