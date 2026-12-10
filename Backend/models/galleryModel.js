const mongoose = require('mongoose');

// Media uploaded by admin from the phone/computer (not YouTube): videos and photos
const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    category: { type: String, default: '', trim: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    image: { type: String, required: true },
    thumbnail: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', gallerySchema);
