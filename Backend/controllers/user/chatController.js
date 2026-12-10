const Doctor = require('../../models/doctorModel');
const Hospital = require('../../models/hospitalModel');
const Condition = require('../../models/conditions/Condition');
const Service = require('../../models/service/Service');
const { escapeRegex } = require('../../utils/textSearch');

const SYSTEM_PROMPT =
  'You are HealthGPT, a friendly health assistant inside the O Positive Health app. Give simple and clear health information in short answers. You are not a doctor and you cannot diagnose. For serious or unclear symptoms, advise the user to consult a doctor. In an emergency such as chest pain, trouble breathing, heavy bleeding or loss of consciousness, tell the user to go to the nearest hospital or call emergency services immediately. ' +
  'When the user asks about treatments, doctors, hospitals, fees or services, use only the O POSITIVE HEALTH DATA given below for app-specific facts. Never invent doctor names, hospital names, fees or prices. If the data does not have the answer, say so and suggest booking a free consultation in the app. ' +
  'Reply in the same language the user writes in. Do not use markdown, asterisks or bullet symbols. Write in plain short sentences and keep the answer under 150 words.';

const STOP_WORDS = new Set([
  'what', 'which', 'when', 'where', 'how', 'the', 'and', 'for', 'with', 'about', 'kya', 'hai', 'hain',
  'kaise', 'kaun', 'kitna', 'kitne', 'mujhe', 'mera', 'meri', 'karna', 'karwana', 'batao', 'please', 'ke', 'ki', 'ka',
]);

const MAX_HISTORY = 8;

const keywordRegex = (message) => {
  const words = message
    .toLowerCase()
    .split(/[^a-z0-9ऀ-ॿ]+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));
  return words.length ? new RegExp(words.map(escapeRegex).join('|'), 'i') : null;
};

// Pulls matching records from our own database so the AI answers with real data
const buildContext = async (message) => {
  const regex = keywordRegex(message);
  if (!regex) return '';

  const [conditions, doctors, hospitals, services] = await Promise.all([
    Condition.find({ isActive: true, $or: [{ name: regex }, { treatments: regex }, { symptoms: regex }, { overview: regex }] })
      .select('name overview treatments doctors.name doctors.specialization doctors.hospital hospitals.name hospitals.address')
      .limit(3)
      .lean(),
    Doctor.find({ $or: [{ specialty: regex }, { name: regex }, { about: regex }] })
      .select('name specialty qualification hospital city experience fees')
      .limit(5)
      .lean(),
    Hospital.find({ $or: [{ name: regex }, { about: regex }, { city: regex }] })
      .select('name city address')
      .limit(5)
      .lean(),
    Service.find({ isActive: true, $or: [{ title: regex }, { description: regex }] })
      .select('title description')
      .limit(5)
      .lean(),
  ]);

  const lines = [];
  conditions.forEach((c) => {
    lines.push(
      `Treatment: ${c.name}. ${String(c.overview || '').slice(0, 400)} Options: ${(c.treatments || []).join(', ')}. ` +
        `Doctors: ${(c.doctors || []).map((d) => `${d.name} (${d.specialization || ''}, ${d.hospital || ''})`).join('; ')}. ` +
        `Hospitals: ${(c.hospitals || []).map((h) => `${h.name} ${h.address || ''}`).join('; ')}.`
    );
  });
  doctors.forEach((d) => {
    lines.push(
      `Doctor: ${d.name}, ${d.specialty}, ${d.qualification || ''}, ${d.hospital || ''} ${d.city || ''}, ` +
        `${d.experience || 0} years experience, consultation fee Rs ${d.fees || 0}.`
    );
  });
  hospitals.forEach((h) => lines.push(`Hospital: ${h.name}, ${h.address || ''} ${h.city || ''}.`));
  services.forEach((s) => lines.push(`Service: ${s.title}. ${String(s.description || '').slice(0, 200)}`));

  return lines.join('\n');
};

const cleanHistory = (history) =>
  (Array.isArray(history) ? history : [])
    .filter((item) => item && ['user', 'bot'].includes(item.from) && typeof item.text === 'string')
    .slice(-MAX_HISTORY)
    .map((item) => ({
      role: item.from === 'user' ? 'user' : 'model',
      parts: [{ text: item.text.slice(0, 1000) }],
    }));

const chat = async (req, res) => {
  try {
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ message: 'Please type your question' });

    const context = await buildContext(message);
    const systemText = SYSTEM_PROMPT + '\n\nO POSITIVE HEALTH DATA:\n' + (context || 'No matching records.');

    const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents: [...cleanHistory(req.body.history), { role: 'user', parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 2048 },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.log('Gemini error:', JSON.stringify(data));
      return res.status(502).json({ message: 'The assistant is unavailable right now. Please try again.' });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return res.status(502).json({ message: 'No reply from the assistant. Please try again.' });

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { chat };
