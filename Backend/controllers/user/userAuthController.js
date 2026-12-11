const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../../models/user/userModel');
const Otp = require('../../models/user/otpModel');
const sendEmail = require('../../utils/sendEmail');
const validateEmail = require('../../utils/validateEmail');
const { normalizePhone } = require('../../utils/phone');
const { isStrongPassword, PASSWORD_RULE_MESSAGE } = require('../../utils/password');

const RESET_TTL_MINUTES = 10;
const RESEND_SECONDS = Number(process.env.OTP_RESEND_SECONDS) || 30;
const MAX_ATTEMPTS = 5;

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
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ message: 'Please enter your email' });
    }

    const user = await User.exists({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const last = await Otp.findOne({ target: email, purpose: 'reset' }).sort({ createdAt: -1 });
    if (last && Date.now() - last.createdAt.getTime() < RESEND_SECONDS * 1000) {
      return res.status(429).json({ message: `Please wait ${RESEND_SECONDS} seconds before trying again` });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await Otp.deleteMany({ target: email, purpose: 'reset' });
    await Otp.create({
      target: email,
      channel: 'email',
      purpose: 'reset',
      codeHash: await bcrypt.hash(code, 10),
      expiresAt: new Date(Date.now() + RESET_TTL_MINUTES * 60 * 1000),
    });

    try {
      await sendEmail(
        email,
        'O Positive Health - Password reset OTP',
        `Your OTP is ${code}. It is valid for ${RESET_TTL_MINUTES} minutes.`
      );
    } catch (err) {
      await Otp.deleteMany({ target: email, purpose: 'reset' });
      throw err;
    }

    res.json({ message: 'OTP sent to your email' });
  } catch (err) {
    console.log('FORGOT PASSWORD ERROR:', err.message);
    res.status(500).json({ message: 'Could not send the OTP email. Please try again later.' });
  }
};

// ---------- RESET PASSWORD: OTP check karke naya password ----------
const resetPassword = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Please enter email, OTP and new password' });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }

    const record = await Otp.findOne({ target: email, purpose: 'reset' }).sort({ createdAt: -1 });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      await record.deleteOne();
      return res.status(429).json({ message: 'Too many wrong attempts. Please request a new OTP.' });
    }
    if (!(await bcrypt.compare(String(otp), record.codeHash))) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: 'Incorrect OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    // Naya password purane jaisa nahi hona chahiye
    if (user.password && (await bcrypt.compare(newPassword, user.password))) {
      return res.status(400).json({ message: 'New password must be different from the old one' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    await Otp.deleteMany({ target: email, purpose: 'reset' });

    res.json({ message: 'Password changed. Please log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, forgotPassword, resetPassword };