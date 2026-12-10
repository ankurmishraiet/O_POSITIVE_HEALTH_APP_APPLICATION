const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  {
    heading: { type: String, default: '', trim: true },
    body: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const pageContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, default: '', trim: true },
    tagline: { type: String, default: '', trim: true },
    intro: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    sections: { type: [sectionSchema], default: undefined },
    phone: { type: String, default: '', trim: true },
    whatsapp: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    link: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PageContent', pageContentSchema);
