const mongoose = require("mongoose");

const SubscriptionPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true // e.g., 'Free', 'Pro', 'Enterprise'
  },
  price: {
    type: Number,
    required: true,
    default: 0 // free or paid
  },
  currency: {
    type: String,
    default: 'USD' // 'USD'
  },
  durationDays: {
    type: Number,
    required: true,
    default: 30 // validity of plan
  },

  // 🚫 Limits
  dailyMessageLimit: {
    type: Number,
    required: true
  },
  dailyImageLimit: {
    type: Number,
    required: true
  },
  dailyVideoLimit: {
    type: Number,
    required: true
  },
  dailyPdfLimit: {
    type: Number,
    required: true
  },
  dailyTokenLimit: {
    type: Number,
    default: 10000 // optional, useful for GPT usage
  },

  // 🔖 Extras
  description: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isDefault: {
    type: Boolean,
    default: false // default plan assigned to new users
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("SubscriptionPlan", SubscriptionPlanSchema);
