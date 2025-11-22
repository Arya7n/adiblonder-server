// const express = require('express');
// const router = express.Router();
// const { register, login } = require('../controllers/authController');

// router.post('/register', register);
// router.post('/login', login);

// module.exports = router;


const express = require('express');
const router = express.Router();
const userAuthController = require('../controllers/userAuthController');
const { authenticate } = require('../middleware/authenticate');

// Request Otp
router.post('/request-otp', userAuthController.requestOtp)
// User Registration
router.post('/register', userAuthController.registerUser);

// User Login
router.post('/login', userAuthController.loginUser);

// Change Password (requires authentication)
router.post('/change-password', authenticate, userAuthController.changePassword);

// User Logout (requires authentication)
router.post('/logout', authenticate, userAuthController.logoutUser);

// Authentication Check (requires authentication)
router.get('/profile', authenticate, userAuthController.userAuthentication);
router.patch('/update-profile', authenticate, userAuthController.updateProfile);

module.exports = router;
