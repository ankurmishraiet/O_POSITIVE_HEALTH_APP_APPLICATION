const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Builds a case-insensitive $or query over the given fields
const matchAny = (fields, text) => {
  const regex = new RegExp(escapeRegex(text), 'i');
  return { $or: fields.map((field) => ({ [field]: regex })) };
};

module.exports = { escapeRegex, matchAny };
