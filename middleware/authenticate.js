const jwt = require('jsonwebtoken');
const blacklistedTokens = require("../models/blacklistedTokens");
const User = require("../models/User");
const config = require('../config/app');

// 🔹 UPDATED: Middleware for Authentication with blacklist check
exports.authenticate = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided' });
      }
  
      const token = authHeader.split(' ')[1];
  
      // Check if token is blacklisted
      const isBlacklisted = await blacklistedTokens.findOne({ token });
      if (isBlacklisted) {
        return res.status(401).json({ message: 'Token has been revoked' });
      }
  
      const decoded = jwt.verify(token, config.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }     
      req.user = user
      next();
    } catch (err) {
      console.log("error", err)
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };