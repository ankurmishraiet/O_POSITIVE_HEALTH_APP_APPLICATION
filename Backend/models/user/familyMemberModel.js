const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    relation: { type: String, required: true },
    dob: { type: Date },
    mobile: { type: String, default: '', trim: true },
    age: { type: Number },
    gender: { type: String, enum: ['M', 'F', 'O'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
