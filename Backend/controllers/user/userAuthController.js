const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../../models/user/userModel');
const sendEmail = require('../../utils/sendEmail');
const validateEmail = require('../../utils/validateEmail');
const { normalizePhone } = require('../../utils/phone');
const { isStrongPassword, PASSWORD_RULE_MESSAGE } = require('../../utils/password');

// Token banane ka chhota helper
const makeToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// ---------- SIGN UP ----------
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter name, email and password' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }

    const emailError = await validateEmail(email);
    if (emailError) {
      return res.status(400).json({ message: emailError });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({
      token: makeToken(user),
      user: user.toPublic(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ---------- LOGIN: mobile number ya email + password ----------
const login = async (req, res) => {
  try {
    const { password } = req.body;
    const identifier = String(req.body.identifier || req.body.email || '').trim();

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Please enter mobile number or email and password' });
    }

    const phone = normalizePhone(identifier);
    const query = phone ? { phone } : { email: identifier.toLowerCase() };

    const user = await User.findOne(query);
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: 'Incorrect mobile/email or password' });
    }

    res.json({ token: makeToken(user), user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ---------- FORGOT PASSWORD: email par OTP bhejo ----------
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Please enter your email' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    user.resetCode = code;
    user.resetCodeExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendEmail(
      user.email,
      'O Positive Health - Password reset OTP',
      'Your OTP is ' + code + '. It is valid for 10 minutes.'
    );

    res.json({ message: 'OTP sent to your email' });
  } catch (err) {
    console.log('FORGOT PASSWORD ERROR:', err.message);
    res.status(500).json({ message: 'Could not send the OTP email. Please try again later.' });
  }
};

// ---------- RESET PASSWORD: OTP check karke naya password ----------
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Please enter email, OTP and new password' });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.resetCode || user.resetCode !== otp) {
      return res.status(400).json({ message: 'Incorrect OTP' });
    }
    if (user.resetCodeExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    // Naya password purane jaisa nahi hona chahiye
    if (user.password && (await bcrypt.compare(newPassword, user.password))) {
      return res.status(400).json({ message: 'New password must be different from the old one' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetCode = '';
    user.resetCodeExpiry = undefined;
    await user.save();

    res.json({ message: 'Password changed. Please log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, forgotPassword, resetPassword };