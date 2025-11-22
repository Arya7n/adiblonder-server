const express = require('express');
const router = express.Router();
const { handleWebhook } = require('../controllers/stripeWebhookController');
const { createCheckoutSession } = require('../controllers/stripeCheckoutController');

// Stripe webhook endpoint
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Create checkout session endpoint
router.post('/create-checkout', createCheckoutSession);

// Add a test endpoint to verify the route is working
router.get('/test', (req, res) => {
  res.json({ status: 'Stripe routes are working' });
});

module.exports = router; 