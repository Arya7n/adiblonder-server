// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// exports.register = async (req, res) => {
//   const user = new User(req.body);
//   await user.save();
//   const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
//   res.json({ token });
// };

// exports.login = async (req, res) => {
//   const { name } = req.body;
//   const user = await User.findOne({ name });
//   if (!user) return res.status(404).json({ error: 'User not found' });
//   const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
//   res.json({ token });
// };
