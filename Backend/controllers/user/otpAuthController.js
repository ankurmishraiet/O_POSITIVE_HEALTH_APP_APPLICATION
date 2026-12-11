const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../../models/user/userModel');
const Otp = require('../../models/user/otpModel');
const sendSms = require('../../utils/sendSms');
const { isSmsConfigured } = sendSms;
const sendEmail = require('../../utils/sendEmail');
const validateEmail = require('../../utils/validateEmail');
const { normalizePhone } = require('../../utils/phone');
const { isStrongPassword, PASSWORD_RULE_MESSAGE } = require('../../utils/password');

const OTP_TTL_MINUTES = Number(process.env.OTP_TTL_MINUTES) || 5;
const RESEND_SECONDS = Number(process.env.OTP_RESEND_SECONDS) || 30;
const MAX_ATTEMPTS = 5;
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

const makeToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Works out where the OTP goes: login uses one identifier, signup uses the chosen channel
const resolveTarget = (body) => {
  if (body.purpose === 'login') {
    const value = String(body.identifier || '').trim();
    const phone = normalizePhone(value);
    if (phone) return { target: phone, channel: 'sms', query: { phone } };
    const email = value.toLowerCase();
    if (EMAIL_FORMAT.test(email)) return { target: email, channel: 'email', query: { email } };
    return { error: 'Please enter a valid mobile number or email' };
  }

  if (body.purpose === 'signup') {
    const phone = normalizePhone(body.phone);
    const email = String(body.email || '').trim().toLowerCase();
    if (!phone) return { error: 'Please enter a valid 10-digit mobile number' };
    return body.channel === 'email'
      ? { target: email, channel: 'email', phone, email }
      : { target: phone, channel: 'sms', phone, email };
  }

  return { error: 'Invalid request' };
};

const checkSignupDetails = async ({ name, password }, phone, email) => {
  if (!name || !name.trim()) return 'Please enter a name';
  if (!isStrongPassword(password)) return PASSWORD_RULE_MESSAGE;

  const emailError = await validateEmail(email);
  if (emailError) return emailError;

  const [emailUser, phoneUser] = await Promise.all([User.exists({ email }), User.exists({ phone })]);
  if (emailUser) return 'An account with this email already exists';
  if (phoneUser) return 'An account with this number already exists. Please log in.';
  return null;
};

const maskEmail = (email) => {
  const [name, domain] = email.split('@');
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 3))}@${domain}`;
};

// Until an SMS service is set up, a mobile-number OTP goes to the email linked with that number
const deliverOtp = async ({ channel, target, email }, code) => {
  const text = `${code} is your O Positive Health OTP. Valid for ${OTP_TTL_MINUTES} minutes.`;

  if (channel === 'sms' && isSmsConfigured()) {
    await sendSms(target, text);
    return { via: 'sms', sentTo: target };
  }

  const to = channel === 'email' ? target : email;
  await sendEmail(to, 'O Positive Health - Your OTP', text);
  return { via: 'email', sentTo: maskEmail(to) };
};

const sendOtp = async (req, res) => {
  try {
    const { purpose } = req.body;
    const resolved = resolveTarget(req.body);
    if (resolved.error) return res.status(400).json({ message: resolved.error });

    const { target, channel } = resolved;

    let email = resolved.email;
    if (purpose === 'login') {
      const user = await User.findOne(resolved.query).select('email');
      if (!user) {
        const message =
          resolved.channel === 'sms'
            ? 'No account is linked to this number. New here? Please sign up. Existing user? Log in with your email and add your mobile number in Account.'
            : 'No account found with this email. Please sign up first.';
        return res.status(404).json({ message });
      }
      email = user.email;
    }

    if (purpose === 'signup') {
      const error = await checkSignupDetails(req.body, resolved.phone, resolved.email);
      if (error) return res.status(400).json({ message: error });
    }

    const last = await Otp.findOne({ target, purpose }).sort({ createdAt: -1 });
    if (last && Date.now() - last.createdAt.getTime() < RESEND_SECONDS * 1000) {
      return res.status(429).json({ message: `Please wait ${RESEND_SECONDS} seconds before trying again` });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await Otp.deleteMany({ target, purpose });
    await Otp.create({
      target,
      channel,
      purpose,
      codeHash: await bcrypt.hash(code, 10),
      expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
    });

    let delivery;
    try {
      delivery = await deliverOtp({ channel, target, email }, code);
    } catch (err) {
      await Otp.deleteMany({ target, purpose });
      throw err;
    }
    const { via, sentTo } = delivery;

    res.json({
      message: via === 'sms' ? 'OTP sent by SMS' : `OTP sent to your email ${sentTo}`,
      via,
      sentTo,
      resendAfter: RESEND_SECONDS,
    });
  } catch (err) {
    console.log('SEND OTP ERROR:', err.message);
    res.status(500).json({ message: 'Could not send the OTP. Please try again later.' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { purpose, otp, name, password } = req.body;
    const resolved = resolveTarget(req.body);
    if (resolved.error) return res.status(400).json({ message: resolved.error });
    if (!otp) return res.status(400).json({ message: 'Please enter the OTP' });

    const { target, channel } = resolved;

    const record = await Otp.findOne({ target, purpose }).sort({ createdAt: -1 });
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

    let user;
    if (purpose === 'login') {
      user = await User.findOne(resolved.query);
      if (!user) return res.status(404).json({ message: 'Account not found' });
    } else {
      const error = await checkSignupDetails(req.body, resolved.phone, resolved.email);
      if (error) return res.status(400).json({ message: error });
      user = await User.create({
        name: name.trim(),
        email: resolved.email,
        phone: resolved.phone,
        password: await bcrypt.hash(password, 10),
        phoneVerified: channel === 'sms',
        emailVerified: channel === 'email',
      });
    }

    await Otp.deleteMany({ target });
    res.json({ token: makeToken(user), user: user.toPublic() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'An account with this email or number already exists. Please log in.' });
    }
    console.log('VERIFY OTP ERROR:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendOtp, verifyOtp };
