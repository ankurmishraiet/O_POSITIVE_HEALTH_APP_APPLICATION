const dns = require('dns').promises;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', '10minutemail.com', 'guerrillamail.com',
  'yopmail.com', 'trashmail.com', 'getnada.com', 'sharklasers.com', 'dispostable.com',
  'maildrop.cc', 'fakeinbox.com', 'throwawaymail.com', 'moakt.com', 'emailondeck.com',
]);

const lookupMx = (domain) =>
  Promise.race([
    dns.resolveMx(domain),
    new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 4000)),
  ]);

// Returns an error message, or null when the email is usable
const validateEmail = async (value) => {
  const email = String(value || '').trim().toLowerCase();

  if (!EMAIL_REGEX.test(email)) return 'Please enter a valid email, like name@gmail.com';

  const domain = email.split('@')[1];
  if (DISPOSABLE_DOMAINS.has(domain)) return 'Temporary email addresses are not allowed';

  try {
    const records = await lookupMx(domain);
    if (!records || records.length === 0) return 'This email domain cannot receive mail';
  } catch (err) {
    if (['ENOTFOUND', 'ENODATA'].includes(err.code)) {
      return 'This email domain does not exist';
    }
  }

  return null;
};

module.exports = validateEmail;
