const Doctor = require('../../models/doctorModel');
const Hospital = require('../../models/hospitalModel');
const Condition = require('../../models/conditions/Condition');
const Service = require('../../models/service/Service');
const Video = require('../../models/videoModel');
const Article = require('../../models/articleModel');
const { escapeRegex, matchAny } = require('../../utils/textSearch');

const LIMIT = 6;

const search = async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const city = String(req.query.city || '').trim();

    if (q.length < 2) {
      return res.json({ doctors: [], hospitals: [], conditions: [], services: [], videos: [], articles: [] });
    }

    const cityFilter = city ? { city: new RegExp('^' + escapeRegex(city) + '$', 'i') } : {};

    const [doctors, hospitals, conditions, services, videos, articles] = await Promise.all([
      Doctor.find({ ...matchAny(['name', 'specialty', 'hospital', 'qualification'], q), ...cityFilter })
        .select('name specialty hospital city photo fees rating')
        .limit(LIMIT),
      Hospital.find({ ...matchAny(['name', 'address', 'about'], q), ...cityFilter })
        .select('name city address image rating')
        .limit(LIMIT),
      Condition.find({ isActive: true, ...matchAny(['name', 'overview', 'treatments', 'symptoms'], q) })
        .select('name slug icon iconUrl')
        .limit(LIMIT),
      Service.find({ isActive: true, ...matchAny(['title', 'description'], q) })
        .select('title slug iconKey iconUrl')
        .limit(LIMIT),
      Video.find(matchAny(['title', 'category'], q)).select('title youtubeUrl thumbnail').limit(LIMIT),
      Article.find(matchAny(['title', 'author'], q)).select('title image author').limit(LIMIT),
    ]);

    res.json({ doctors, hospitals, conditions, services, videos, articles });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCities = async (req, res) => {
  try {
    const [doctorCities, hospitalCities] = await Promise.all([
      Doctor.distinct('city'),
      Hospital.distinct('city'),
    ]);

    const unique = new Map();
    [...doctorCities, ...hospitalCities].forEach((name) => {
      const clean = String(name || '').trim();
      if (clean) unique.set(clean.toLowerCase(), clean);
    });

    res.json([...unique.values()].sort((a, b) => a.localeCompare(b)));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { search, getCities };
