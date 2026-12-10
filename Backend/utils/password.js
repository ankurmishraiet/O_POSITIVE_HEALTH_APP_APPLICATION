// Password kam se kam 8 akshar ka ho, usme letter aur number dono hon
const PASSWORD_RULE_MESSAGE = 'Password kam se kam 8 akshar ka ho, usme letter aur number dono hon';

const isStrongPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);

module.exports = { isStrongPassword, PASSWORD_RULE_MESSAGE };
