const mongoose = require("mongoose");

const TokenUsageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Chat",
    required: true
  },
  messageId : {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Message",
  },
  promptTokens: {
    type: Number,
    required: true
  },
  completionTokens: {
    type: Number,   
    required: true
  },
  totalTokens: {
    type: Number,
    required: true
  },
  cost: {
    type: Number, 
    required: false
  },
  model: {
    type: String, 
    default: 'gpt-4o-mini'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("TokenUsage", TokenUsageSchema);
