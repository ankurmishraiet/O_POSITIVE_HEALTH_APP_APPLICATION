const User = require('../../models/user/userModel');

const getProfile = async (req, res) => {
  res.json(req.user.toPublic());
};

// Email login ID hai isliye nahi badalta; naam aur city badal sakte hain
const updateProfile = async (req, res) => {
  try {
    const { name, city } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: 'Naam daalna zaruri hai' });
      updates.name = name.trim();
    }
    if (city !== undefined) updates.city = String(city).trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Kuch update karne ke liye bhejo' });
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: 'after' });
    res.json({ user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile, updateProfile };
