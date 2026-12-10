const PageContent = require('../models/pageContentModel');
const DEFAULTS = require('../config/pageDefaults');

const ALLOWED_FIELDS = ['title', 'tagline', 'intro', 'image', 'sections', 'phone', 'whatsapp', 'email', 'address', 'link'];
const EMPTY_PAGE = Object.fromEntries(ALLOWED_FIELDS.map((field) => [field, field === 'sections' ? [] : '']));

const withDefaults = (key, page) => {
  const saved = Object.fromEntries(Object.entries(page || {}).filter(([, value]) => value !== undefined));
  return { ...EMPTY_PAGE, ...DEFAULTS[key], ...saved, key };
};

const getPage = async (req, res) => {
  try {
    const key = req.params.key.toLowerCase();
    if (!DEFAULTS[key]) return res.status(404).json({ message: 'Page not found' });

    const page = await PageContent.findOne({ key }).lean();
    res.json(withDefaults(key, page));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updatePage = async (req, res) => {
  try {
    const key = req.params.key.toLowerCase();
    if (!DEFAULTS[key]) return res.status(404).json({ message: 'Page not found' });

    const updates = {};
    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (updates.sections !== undefined) {
      if (!Array.isArray(updates.sections)) return res.status(400).json({ message: 'Invalid sections' });
      updates.sections = updates.sections
        .map((item) => ({ heading: String(item.heading || '').trim(), body: String(item.body || '').trim() }))
        .filter((item) => item.heading || item.body);
    }
    if (updates.title !== undefined && !String(updates.title).trim()) {
      return res.status(400).json({ message: 'Please enter a title' });
    }

    const page = await PageContent.findOneAndUpdate(
      { key },
      { $set: updates },
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).lean();

    res.json(withDefaults(key, page));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getPage, updatePage, PAGE_KEYS: Object.keys(DEFAULTS) };
