// Password must be at least 8 characters with letters and numbers
const PASSWORD_RULE_MESSAGE = 'Password must be at least 8 characters with letters and numbers';

const isStrongPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);

module.exports = { isStrongPassword, PASSWORD_RULE_MESSAGE };
