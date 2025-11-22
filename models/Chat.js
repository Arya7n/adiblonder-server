const mongoose = require('mongoose');
const { strictValidationPlugin } = require('../plugins/strictValidationPlugin');

const chatSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userMessage: { type: String },
  whatsappMessageId :  { type: String },
  replied: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
  aiReply: { type: String },
  timestamp: { type: Date, default: Date.now },
  messageType: { 
    type: String, 
    enum: ['text', 'image', 'media', 'conversation', 'system', 'notification'], 
    default: 'text' 
  },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  statusTimestamp: { type: Date },
  imageData: {
    filename: String,
    path: String,
    size: Number,
    mimetype: String,
    analysis: String
  },
  tokenUsage: {
    prompt_tokens : Number,
    completion_tokens : Number,
    total_tokens : Number
  },
}, { timestamps: true });

// chatSchema.plugin(strictValidationPlugin);

module.exports = mongoose.model('Chat', chatSchema);
