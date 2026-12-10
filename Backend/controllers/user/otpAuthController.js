const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../../models/user/userModel');
const Otp = require('../../models/user/otpModel');
const sendSms = require('../../utils/sendSms');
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
    return { error: 'Sahi mobile number ya email daalo' };
  }

  if (body.purpose === 'signup') {
    const phone = normalizePhone(body.phone);
    const email = String(body.email || '').trim().toLowerCase();
    if (!phone) return { error: 'Sahi 10 digit mobile number daalo' };
    return body.channel === 'email'
      ? { target: email, channel: 'email', phone, email }
      : { target: phone, channel: 'sms', phone, email };
  }

  return { error: 'Invalid request' };
};

const checkSignupDetails = async ({ name, password }, phone, email) => {
  if (!name || !name.trim()) return 'Naam daalo';
  if (!isStrongPassword(password)) return PASSWORD_RULE_MESSAGE;

  const emailError = await validateEmail(email);
  if (emailError) return emailError;

  const [emailUser, phoneUser] = await Promise.all([User.exists({ email }), User.exists({ phone })]);
  if (emailUser) return 'Is email se account pehle se hai';
  if (phoneUser) return 'Is number se account pehle se hai, login karo';
  return null;
};

const deliverOtp = (channel, target, code) => {
  const text = `${code} is your O Positive Health OTP. Valid for ${OTP_TTL_MINUTES} minutes.`;
  return channel === 'sms'
    ? sendSms(target, text)
    : sendEmail(target, 'O Positive Health - Your OTP', text);
};

const sendOtp = async (req, res) => {
  try {
    const { purpose } = req.body;
    const resolved = resolveTarget(req.body);
    if (resolved.error) return res.status(400).json({ message: resolved.error });

    const { target, channel } = resolved;

    if (purpose === 'login' && !(await User.exists(resolved.query))) {
      return res.status(404).json({ message: 'Is number/email se koi account nahi hai, pehle sign up karo' });
    }

    if (purpose === 'signup') {
      const error = await checkSignupDetails(req.body, resolved.phone, resolved.email);
      if (error) return res.status(400).json({ message: error });
    }

    const last = await Otp.findOne({ target, purpose }).sort({ createdAt: -1 });
    if (last && Date.now() - last.createdAt.getTime() < RESEND_SECONDS * 1000) {
      return res.status(429).json({ message: `${RESEND_SECONDS} second baad dobara try karo` });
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

    await deliverOtp(channel, target, code);

    res.json({
      message: channel === 'sms' ? 'OTP SMS par bhej diya' : 'OTP email par bhej diya',
      channel,
      resendAfter: RESEND_SECONDS,
    });
  } catch (err) {
    console.log('SEND OTP ERROR:', err.message);
    res.status(500).json({ message: 'OTP nahi bhej paaye, thodi der baad try karo' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { purpose, otp, name, password } = req.body;
    const resolved = resolveTarget(req.body);
    if (resolved.error) return res.status(400).json({ message: resolved.error });
    if (!otp) return res.status(400).json({ message: 'OTP daalo' });

    const { target, channel } = resolved;

    const record = await Otp.findOne({ target, purpose }).sort({ createdAt: -1 });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP expire ho gaya, naya OTP mangao' });
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      await record.deleteOne();
      return res.status(429).json({ message: 'Bahut baar galat OTP, naya OTP mangao' });
    }

    if (!(await bcrypt.compare(String(otp), record.codeHash))) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: 'OTP galat hai' });
    }

    let user;
    if (purpose === 'login') {
      user = await User.findOne(resolved.query);
      if (!user) return res.status(404).json({ message: 'Account nahi mila' });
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
    console.log('VERIFY OTP ERROR:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendOtp, verifyOtp };
