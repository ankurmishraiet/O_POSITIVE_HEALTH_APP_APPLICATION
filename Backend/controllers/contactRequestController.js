const ContactRequest = require('../models/contactRequestModel');
const Doctor = require('../models/doctorModel');

const TYPES = ['Patient', 'Doctor', 'Clinic/Hospital'];
const STATUSES = ['new', 'contacted', 'closed'];

const createRequest = async (req, res) => {
  try {
    const { type, name, speciality, city, message } = req.body;
    const mobile = String(req.body.mobile || '').replace(/\D/g, '');

    if (!TYPES.includes(type)) return res.status(400).json({ message: 'Please select a type' });
    if (!name || !name.trim()) return res.status(400).json({ message: 'Please enter a name' });
    if (!/^[6-9]\d{9}$/.test(mobile)) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number' });

    await ContactRequest.create({ type, name: name.trim(), mobile, speciality, city, message });
    res.status(201).json({ message: 'Thank you! Our team will contact you soon.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getSpecialities = async (req, res) => {
  try {
    const list = (await Doctor.distinct('specialty')).map((item) => String(item).trim()).filter(Boolean);
    res.json([...new Set(list)].sort((a, b) => a.localeCompare(b)));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const listRequests = async (req, res) => {
  try {
    const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
    res.json(await ContactRequest.find(filter).sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateStatus = async (req, res) => {
  try {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    const item = await ContactRequest.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' });
    if (!item) return res.status(404).json({ message: 'Request not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteRequest = async (req, res) => {
  try {
    const item = await ContactRequest.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createRequest, getSpecialities, listRequests, updateStatus, deleteRequest };
