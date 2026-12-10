const Subscriber = require('../models/subscriberModel');
const validateEmail = require('../utils/validateEmail');

const subscribe = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();

    const error = await validateEmail(email);
    if (error) return res.status(400).json({ message: error });

    if (await Subscriber.exists({ email })) {
      return res.status(409).json({ message: 'You are already subscribed' });
    }

    await Subscriber.create({ email });
    res.status(201).json({ message: 'Subscribed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getSubscribers = async (req, res) => {
  try {
    res.json(await Subscriber.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const removeSubscriber = async (req, res) => {
  try {
    const item = await Subscriber.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Subscriber not found' });
    res.json({ message: 'Subscriber hata diya' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { subscribe, getSubscribers, removeSubscriber };
