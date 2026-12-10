// Accepts 10-digit Indian numbers with or without +91 / 0 prefix
const normalizePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.replace(/^0/, '');
  return /^[6-9]\d{9}$/.test(local) ? '+91' + local : null;
};

module.exports = { normalizePhone };
