// Schedule configuration for LWCOACH

const SCHEDULE_CONFIG = {
  MORNING: {
    HOUR: 7,
    MINUTE: 0,
    SECOND: 0,
    MILLISECOND: 0
  },
  EVENING: {
    HOUR: 20,
    MINUTE: 0,
    SECOND: 0,
    MILLISECOND: 0
  },
  WEEKLY: {
    DAY: 0, // Sunday
    HOUR: 10,
    MINUTE: 0,
    SECOND: 0,
    MILLISECOND: 0
  }
};

// Message templates for different times of day
const MESSAGE_TEMPLATES = {
  MORNING: [
    "Good morning, {name}! New day = new energy 🌞\nDid you sleep well? Ready to stay on track today?",
    "Rise and shine, {name}! 🌅\nHow are you feeling today? Ready to make healthy choices?",
    "Morning {name}! 🌞\nLet's start the day with positive energy. How did you sleep?"
  ],
  EVENING: [
    "Hey {name}! 🌙\nHow was your day? Did you stick to your nutrition goals?",
    "Evening check-in, {name}! 🌛\nHow are you feeling about your progress today?",
    "Hi {name}! 🌠\nLet's reflect on your day. How did your healthy choices go?"
  ],
  WEEKLY: [
    "Hey {name}! 📊\nTime for your weekly check-in. Want to review your progress?",
    "Weekly reflection time, {name}! 📈\nHow do you feel about your progress this week?",
    "Hi {name}! 📋\nLet's look at your week. Would you like to review your achievements?"
  ]
};

// Emotional support message templates
const EMOTIONAL_SUPPORT = {
  STRUGGLING: [
    "I understand this journey can be challenging. Remember, every small step counts! 💪\nWould you like some quick tips for managing cravings?",
    "It's okay to have tough days. You're not alone in this! 🤗\nLet's focus on one small win you can achieve today.",
    "I hear you, and I'm here to support you. 🌟\nWould you like to talk about what's making this difficult?"
  ],
  NOT_LOSING: [
    "Let's review some common factors that might be affecting your progress:\n• Water intake\n• Sleep quality\n• Stress levels\n• Meal timing\nWhich would you like to discuss?",
    "Progress isn't always linear, and that's normal! 📊\nWould you like to review your recent habits?",
    "Let's check your routine. Sometimes small adjustments can make a big difference! 🔍\nWhat's been your biggest challenge lately?"
  ],
  WANTING_TO_QUIT: [
    "I understand you're feeling discouraged. Remember why you started this journey! 🌟\nWould you like to take a short break and come back when you're ready?",
    "Your health journey is unique to you. 💫\nLet's talk about what's making you want to quit and find a solution together.",
    "It's okay to feel this way. 🌈\nWould you like to set smaller, more achievable goals for now?"
  ]
};

// Progress tracking configuration
const PROGRESS_CONFIG = {
  UPDATE_FREQUENCY: {
    DAILY: true,
    WEEKLY: true,
    MONTHLY: true
  },
  TRACKING_METRICS: [
    'weight',
    'meals',
    'water',
    'exercise',
    'sleep'
  ],
  GOAL_THRESHOLD: 100, // Percentage for goal completion
  WEIGHT_CHANGE_THRESHOLD: 0.5 // Minimum weight change to track (in kg)
};

// Export all configurations
module.exports = {
  SCHEDULE_CONFIG,
  MESSAGE_TEMPLATES,
  EMOTIONAL_SUPPORT,
  PROGRESS_CONFIG
}; 