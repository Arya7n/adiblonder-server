const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'file'],
    required: true,
    default: 'text',
  },
  content: {
    type: String,
    required: function () {
      return this.messageType === 'text';
    },
  },
  mediaUrl: {
    type: String,
    required: function () {
      return ['image', 'video', 'audio', 'file'].includes(this.messageType);
    },
  },
  fileName: {
    type: String,
  },
  fileSize: {
    type: Number,
  },
  mimeType: {
    type: String,
  },
  replyTo : {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message', 
  },
  tokenUsage: {
    prompt_tokens : Number,
    completion_tokens : Number,
    total_tokens : Number
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    type: Object,
    default: {},
  },
});


const Message = mongoose.model('Message', messageSchema)

module.exports = Message;