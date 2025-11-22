const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: String,
  code: String,
  expiresAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Otp', otpSchema);
