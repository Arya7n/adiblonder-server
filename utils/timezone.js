const moment = require('moment-timezone');
const axios = require('axios');

// Function to detect timezone from IP address
const detectTimezoneFromIP = async (ip) => {
  try {
    const response = await axios.get(`http://ip-api.com/json/${ip}`);
    if (response.data && response.data.timezone) {
      return response.data.timezone;
    }
  } catch (error) {
    console.error('❌ Error detecting timezone from IP:', error);
  }
  return null;
};

// Function to detect timezone from browser/device
const detectTimezoneFromBrowser = (timezoneString) => {
  if (moment.tz.zone(timezoneString)) {
    return timezoneString;
  }
  return null;
};

// Function to detect timezone from phone number
const detectTimezoneFromPhone = (phoneNumber) => {
  // Default to UTC if no phone number provided
  if (!phoneNumber) return 'UTC';

  // Remove any non-digit characters
  const cleanNumber = phoneNumber.replace(/\D/g, '');

  // Country code mapping to timezone
  const countryTimezones = {
    '1': 'America/New_York', // USA/Canada
    '44': 'Europe/London',   // UK
    '91': 'Asia/Kolkata',    // India
    '52': 'America/Mexico_City', // Mexico
    '86': 'Asia/Shanghai',   // China
    '81': 'Asia/Tokyo',      // Japan
    '82': 'Asia/Seoul',      // South Korea
    '61': 'Australia/Sydney', // Australia
    '49': 'Europe/Berlin',   // Germany
    '33': 'Europe/Paris',    // France
    '39': 'Europe/Rome',     // Italy
    '34': 'Europe/Madrid',   // Spain
    '55': 'America/Sao_Paulo', // Brazil
    '7': 'Europe/Moscow',    // Russia
    '971': 'Asia/Dubai',     // UAE
    '966': 'Asia/Riyadh',    // Saudi Arabia
    '27': 'Africa/Johannesburg', // South Africa
    '234': 'Africa/Lagos',   // Nigeria
    '20': 'Africa/Cairo',    // Egypt
    '212': 'Africa/Casablanca' // Morocco
  };

  // Try to match country code
  for (const [code, timezone] of Object.entries(countryTimezones)) {
    if (cleanNumber.startsWith(code)) {
      return timezone;
    }
  }

  // Default to UTC if no match found
  return 'UTC';
};

// Function to validate timezone
const validateTimezone = (timezone) => {
  return moment.tz.zone(timezone) !== null;
};

// Function to get all available timezones
const getAllTimezones = () => {
  return moment.tz.names();
};

// Function to get timezone information
const getTimezoneInfo = (timezone) => {
  if (!validateTimezone(timezone)) {
    timezone = 'UTC';
  }
  
  const now = moment().tz(timezone);
  return {
    name: timezone,
    offset: now.utcOffset(),
    dstOffset: now.isDST() ? 60 : 0,
    lastUpdated: new Date(),
    currentTime: now.format('HH:mm:ss'),
    currentDate: now.format('YYYY-MM-DD'),
    isDST: now.isDST(),
    abbreviation: now.format('z')
  };
};

// Function to convert UTC time to user's local time
const convertToUserTime = (utcTime, userTimezone) => {
  return moment(utcTime).tz(userTimezone);
};

// Function to convert user's local time to UTC
const convertToUTC = (localTime, userTimezone) => {
  return moment.tz(localTime, userTimezone).utc();
};

// Function to check if it's time to send a reminder for a user
const isTimeForReminder = (user, reminderType) => {
  const now = moment().tz(user.timezone.name);
  const reminderTime = user.reminderPreferences[reminderType].time;
  const [hours, minutes] = reminderTime.split(':').map(Number);
  
  // For weekly reminders, also check the day
  if (reminderType === 'weekly') {
    const reminderDay = user.reminderPreferences.weekly.day;
    if (now.format('dddd') !== reminderDay) {
      return false;
    }
  }
  
  // Check if it's the right time (within a 5-minute window)
  const reminderMoment = moment().tz(user.timezone.name).set({ hours, minutes });
  const diff = Math.abs(now.diff(reminderMoment, 'minutes'));
  
  return diff <= 5;
};

// Function to get next reminder time for a user
const getNextReminderTime = (user, reminderType) => {
  const now = moment().tz(user.timezone.name);
  const reminderTime = user.reminderPreferences[reminderType].time;
  const [hours, minutes] = reminderTime.split(':').map(Number);
  
  let nextTime = moment().tz(user.timezone.name).set({ hours, minutes });
  
  // For weekly reminders, find the next occurrence of the specified day
  if (reminderType === 'weekly') {
    const reminderDay = user.reminderPreferences.weekly.day;
    const currentDay = now.format('dddd');
    
    if (currentDay !== reminderDay) {
      const daysUntilNext = (moment().day(reminderDay).day() - now.day() + 7) % 7;
      nextTime = nextTime.add(daysUntilNext, 'days');
    }
  }
  
  // If the time has already passed today, schedule for tomorrow
  if (nextTime.isBefore(now)) {
    nextTime = nextTime.add(1, 'days');
  }
  
  return nextTime;
};

module.exports = {
  detectTimezoneFromIP,
  detectTimezoneFromBrowser,
  detectTimezoneFromPhone,
  validateTimezone,
  getAllTimezones,
  getTimezoneInfo,
  convertToUserTime,
  convertToUTC,
  isTimeForReminder,
  getNextReminderTime
}; 