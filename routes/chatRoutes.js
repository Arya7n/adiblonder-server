const express = require('express');
const router = express.Router();
const { chat, history, whatsappWebhook, whatsappVerify } = require('../controllers/chatController');

router.post('/', chat);
router.get('/history', history);

// Routes for WhatsApp webhook
router.post('/whatsapp', whatsappWebhook);
router.get('/whatsapp', whatsappVerify);

module.exports = router;
