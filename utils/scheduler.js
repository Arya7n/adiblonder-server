const cron = require('node-cron');
const User = require('../models/User');
const { sendWhatsAppMessage } = require('./whatsapp');
const { getTranslation } = require('../languages');
const { isTimeForReminder } = require('./timezone');

// Function to send reminder messages
const sendReminderMessages = async (type) => {
  try {
    console.log(`🕒 Checking for ${type} reminders...`);
    
    // Get all users who have opted in for this type of reminder
    const users = await User.find({
      isSubscribed: true,
      [`reminderPreferences.${type}.enabled`]: true
    });

    console.log(`📨 Found ${users.length} users for ${type} reminders`);

    for (const user of users) {
      try {
        // Check if it's time to send the reminder for this user
        if (isTimeForReminder(user, type)) {
          const language = user.language || 'en';
          const message = getTranslation(`followUps.${type}`, language)
            .replace('{name}', user.name);

          await sendWhatsAppMessage(user.phoneNumber, message);
          
          // Update last reminder sent time
          user.lastReminderSent = new Date();
          await user.save();
          
          console.log(`✅ Sent ${type} reminder to ${user.phoneNumber}`);
        }
      } catch (error) {
        console.error(`❌ Failed to send ${type} reminder to ${user.phoneNumber}:`, error);
      }
    }
  } catch (error) {
    console.error(`❌ Error in sendReminderMessages(${type}):`, error);
  }
};

// Initialize scheduler
const initializeScheduler = () => {
  // Run every minute to check for reminders
  cron.schedule('* * * * *', async () => {
    console.log('⏰ Checking for reminders...');
    await sendReminderMessages('morning');
    await sendReminderMessages('evening');
    await sendReminderMessages('weekly');
  });

  console.log('⏰ Scheduler initialized');
};

module.exports = {
  initializeScheduler
}; 