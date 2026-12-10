const nodemailer = require('nodemailer');

const SENDER_NAME = 'O Positive Health';

// Render free plan blocks SMTP ports, so on the server we send through Brevo's HTTPS API.
// Gmail SMTP stays as a fallback for running on the laptop.
const sendWithBrevo = async (to, subject, text) => {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: SENDER_NAME, email: process.env.EMAIL_FROM || process.env.EMAIL_USER },
      to: [{ email: to }],
      subject,
      textContent: text,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error('Brevo: ' + (data.message || res.status));
  }
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
});

const sendWithGmail = (to, subject, text) =>
  transporter.sendMail({ from: `"${SENDER_NAME}" <${process.env.EMAIL_USER}>`, to, subject, text });

const sendEmail = async (to, subject, text) => {
  if (process.env.BREVO_API_KEY) return sendWithBrevo(to, subject, text);

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('EMAIL (not sent, .env missing) to ' + to + ' | ' + text);
    return;
  }
  return sendWithGmail(to, subject, text);
};

module.exports = sendEmail;
