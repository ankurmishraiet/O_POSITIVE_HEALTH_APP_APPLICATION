const Feedback = require('../../models/user/feedbackModel');

const getFeedbacks = async (req, res) => {
  try {
    const rating = Number(req.query.rating);
    const filter = Number.isInteger(rating) && rating >= 1 && rating <= 5 ? { rating } : {};

    const [items, stats] = await Promise.all([
      Feedback.find(filter).populate('user', 'name phone email').sort({ createdAt: -1 }).lean(),
      Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ]);

    res.json({
      total: stats[0]?.count || 0,
      average: stats[0] ? Number(stats[0].avg.toFixed(1)) : 0,
      items,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteFeedback = async (req, res) => {
  try {
    const item = await Feedback.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Feedback nahi mila' });
    res.json({ message: 'Feedback delete ho gaya' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getFeedbacks, deleteFeedback };
