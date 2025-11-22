const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

require('dotenv').config();

const adminRoutes = require('./routes/Admin/adminRoutes');
const planRoutes = require('./routes/Admin/planRoutes');
const subscriptionRoutes = require('./routes/Admin/subscriptionRoutes');

const userRoutes = require('./routes/userRoutes');
const stripeRoutes = require('./routes/stripeRoutes');
const { startReminderCronJob } = require('./services/reminderService');
const { generatePDF } = require('./services/dietService');
const { startThreadRefreshCronJob } = require('./services/threadService');
const { sendTestEmail } = require('./services/emailService');


const app = express();

app.use(cors());

// Regular middleware for all routes except Stripe webhook
app.use((req, res, next) => {
  if (req.originalUrl === '/api/stripe/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use('/uploads', express.static('uploads'));

// MongoDB connection with status logging
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });

// Log MongoDB connection status changes
mongoose.connection.on('connected', () => {
  console.log('🟢 MongoDB connection established');
});

mongoose.connection.on('error', (err) => {
  console.error('🔴 MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🟡 MongoDB disconnected');
});

// Routes

app.use('/api/admin/plans', planRoutes);
app.use('/api/admin/subscription', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/image', require('./routes/imageRoutes'));


app.use('/api/users', userRoutes);
// app.use('/api/user-auth', require('./routes/Api/userAuthRoutes'));
app.use('/api/stripe', stripeRoutes);
app.use('/api/pdf', generatePDF);

app.use('/api/sendemail', sendTestEmail)
startReminderCronJob() // start cron job
startThreadRefreshCronJob()

// Basic Error Handling for uncaught exceptions and unhandled rejections
process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err);
  process.exit(1); // Exit with a failure code
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💔 Unhandled Rejection at:', promise, 'reason:', reason);
  // Application specific logging, throwing an error, or other logic here
});


const PORT = process.env.PORT || 7110;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
});
