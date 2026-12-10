const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String },
    name: { type: String, default: '' },
    phone: { type: String, trim: true },
    phoneVerified: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    city: { type: String, default: '', trim: true },

    resetCode: { type: String, default: '' },
    resetCodeExpiry: { type: Date },

    otp: { type: String, default: '' },
    otpExpiry: { type: Date },
  },
  { timestamps: true }
);

userSchema.index(
  { phone: 1 },
  { unique: true, partialFilterExpression: { phone: { $type: 'string', $gt: '' } } }
);

userSchema.methods.toPublic = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone || '',
    city: this.city || '',
  };
};

module.exports = mongoose.model('User', userSchema);
