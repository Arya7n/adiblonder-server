const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticateUser } = require('../middleware/auth');

// ... existing routes ...

// Email verification route
router.get('/verify-email/:token', chatController.verifyEmail);

// message routes 
// router.post('/', )

module.exports = router; 