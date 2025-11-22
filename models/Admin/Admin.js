const mongoose = require('mongoose');
const {strictValidationPlugin } = require('../../plugins/strictValidationPlugin');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  token : { type : String }
}, { timestamps: true });

adminSchema.plugin(strictValidationPlugin);

module.exports = mongoose.model('Admin', adminSchema);
