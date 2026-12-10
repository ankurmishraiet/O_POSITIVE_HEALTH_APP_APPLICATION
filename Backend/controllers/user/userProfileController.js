const bcrypt = require('bcryptjs');
const User = require('../../models/user/userModel');
const validateEmail = require('../../utils/validateEmail');
const { normalizePhone } = require('../../utils/phone');
const { isStrongPassword, PASSWORD_RULE_MESSAGE } = require('../../utils/password');

const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('password');
  res.json({ ...req.user.toPublic(), hasPassword: Boolean(user?.password) });
};

// Naam, email, city aur mobile number jod ya badal sakte hain
const updateProfile = async (req, res) => {
  try {
    const { name, city, phone, email } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: 'Please enter your name' });
      updates.name = name.trim();
    }
    if (city !== undefined) updates.city = String(city).trim();

    if (email !== undefined && email.trim().toLowerCase() !== req.user.email) {
      const cleanEmail = email.trim().toLowerCase();
      const emailError = await validateEmail(cleanEmail);
      if (emailError) return res.status(400).json({ message: emailError });

      const taken = await User.exists({ email: cleanEmail, _id: { $ne: req.user._id } });
      if (taken) return res.status(400).json({ message: 'This email is linked to another account' });

      updates.email = cleanEmail;
      updates.emailVerified = false;
    }

    if (phone !== undefined && phone !== '') {
      const cleanPhone = normalizePhone(phone);
      if (!cleanPhone) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number' });

      const taken = await User.exists({ phone: cleanPhone, _id: { $ne: req.user._id } });
      if (taken) return res.status(400).json({ message: 'This number is linked to another account' });

      updates.phone = cleanPhone;
      updates.phoneVerified = false;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: 'after' });
    res.json({ user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Purane OTP-only users password set kar sakein; jinka password hai unhe purana password dena hoga
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!isStrongPassword(newPassword || '')) return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });

    const user = await User.findById(req.user._id);
    if (user.password) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      if (await bcrypt.compare(newPassword, user.password)) {
        return res.status(400).json({ message: 'New password must be different from the old one' });
      }
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password saved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile, updateProfile, changePassword };
