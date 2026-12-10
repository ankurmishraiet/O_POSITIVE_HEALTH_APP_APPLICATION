const mongoose = require('mongoose');

const contactRequestSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Patient', 'Doctor', 'Clinic/Hospital'], required: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    speciality: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true, maxlength: 1000 },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactRequest', contactRequestSchema);
