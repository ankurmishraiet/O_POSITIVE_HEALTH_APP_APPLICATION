const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

// Alag model naam taaki Community wale Feedback model se takraaye nahi; data purane collection me hi rahega
module.exports = mongoose.models.AppFeedback || mongoose.model('AppFeedback', feedbackSchema, 'feedbacks');
