const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
  {
    target: { type: String, required: true, index: true },
    channel: { type: String, enum: ['sms', 'email'], required: true },
    purpose: { type: String, enum: ['login', 'signup', 'reset'], required: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// MongoDB deletes the OTP automatically after it expires
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Otp', otpSchema);
