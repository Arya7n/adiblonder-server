const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const User = require('../models/User');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const axios = require('axios');
const { SCHEDULE_CONFIG, MESSAGE_TEMPLATES, EMOTIONAL_SUPPORT, PROGRESS_CONFIG } = require('../config_schedule');
const { sendWhatsAppMessage, processMessageQueue, sendWhatsAppMedia } = require('../utils/whatsapp');
const { getTranslation } = require('../languages');
const config = require('../config/app');
const {
  detectTimezoneFromPhone,
  detectTimezoneFromIP,
  detectTimezoneFromBrowser,
  validateTimezone,
  getAllTimezones,
  getTimezoneInfo
} = require('../utils/timezone');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const { saveUserThreadId } = require('./userController');
const { profileUpdatePrompt, handleAssistantReplyAndUpdateUser, assistentGuidelines, imageAnalyseGuidelines, imageAnalysePrompt } = require('./analyseController');
const { uploadToCloudinary } = require('../config/cloudinary');
const { generateDietPlanContent, detectDietPlanIntent, generateWhatsAppDietPlanMessage, generatePDF } = require('../services/dietService');
const { openAIProfilePrompt, friendlyPrompt, assistantProfile } = require('../prompts/profilePrompt');
const { updateProfile } = require('../services/ProfileService');
const { menuPrompt } = require('../prompts/menuPrompt');
const { buildUserPromptMessage, buildUserPromptMessageForExistingThread } = require('../prompts/userPrompt');
const { sendHoldingMessage } = require('../services/sendHoldingMessage');
const { getPromptBykey } = require('../utils/formatPrompt');
const { checkAndUpdateAiResponse } = require('./Admin/adminMessageController');
const TokenUsage = require('../models/TokenUsage');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const createThreadIdForUser = async () => {
  try {
    const thread = await openai.beta.threads.create()
    return thread?.id
  } catch (error) {
    return null;
  }
}

let userMessageQueue = [];

const waitForRunCompletion = (threadId, runId, timeoutMs = 300000) => {
  const runPromise = async () => {
    let runStatus;
    do {
      await new Promise(resolve => setTimeout(resolve, 1500));
      runStatus = await openai.beta.threads.runs.retrieve(threadId, runId);
      console.log("runStatus", runStatus?.status);

      if (['failed', 'cancelled', 'expired'].includes(runStatus.status)) {
        throw new Error(`Run ${runStatus.status}: ${runStatus.last_error?.message || 'Unknown error'}`);
      }
    } while (runStatus.status !== 'completed');

    return runStatus;
  };

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Run timeout')), timeoutMs);
  });

  return Promise.race([runPromise(), timeoutPromise]);
}

// Add this near the top of the file after the OpenAI initialization
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ OPENAI_API_KEY is not set in environment variables');
  process.exit(1);
}

// Add this function to validate OpenAI configuration
const validateOpenAIConfig = () => {
  if (!openai) {
    throw new Error('OpenAI client not initialized');
  }
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not set');
  }
  return true;
};
// WhatsApp API configuration
const WHATSAPP_SEND_URL = process.env.WHATSAPP_SEND_URL;

// Add these constants at the top with other constants
const REGISTRATION_STEPS = {
  WELCOME: 'welcome',
  MAIN_GOAL: 'main_goal',
  WEIGHT_LOSS_AMOUNT: 'weight_loss_amount',
  WEIGHT_LOSS_TIMEFRAME: 'weight_loss_timeframe',
  MEALS_PER_DAY: 'meals_per_day',
  FREE_QUESTION: 'free_question',
  NAME: 'name',
  AGE: 'age',
  GENDER: 'gender',
  HEIGHT: 'height',
  CURRENT_WEIGHT: 'current_weight',
  TARGET_WEIGHT: 'target_weight',
  DIETARY_PREFERENCES: 'dietary_preferences',
  ENGAGEMENT_FREQUENCY: 'engagement_frequency',
  PERSONALIZATION: 'personalization',
  COMPLETE: 'complete'
};

// Weight loss specific constants
const WEIGHT_LOSS_GOALS = {
  LOSE_WEIGHT: 'lose_weight',
  EAT_HEALTHIER: 'eat_healthier',
  BOOST_ENERGY: 'boost_energy',
  OTHER: 'other'
};

const WEIGHT_LOSS_TIMEFRAMES = {
  ONE_MONTH: '1_month',
  THREE_MONTHS: '3_months',
  SIX_MONTHS: '6_months',
  MORE_THAN_SIX: 'more_than_6_months'
};

const MEALS_PER_DAY_OPTIONS = {
  TWO: '2',
  THREE: '3',
  FOUR_OR_MORE: '4_or_more'
};

// Add subscription-related constants
const MESSAGE_LIMIT = 10; // Messages per day for non-subscribed users
const STRIPE_PAYMENT_LINK = process.env.STRIPE_PAYMENT_LINK;

// Constants for error handling
const TRANSIENT_ERROR_CODES = {
  FACEBOOK: [2, 4, 17, 341, 368, 506, 80000, 80001, 80002, 80003, 80004, 80005, 80006, 80007, 80008, 80009, 80010, 80011, 80012, 80013, 80014, 80015, 80016, 80017, 80018, 80019, 80020, 80021, 80022, 80023, 80024, 80025, 80026, 80027, 80028, 80029, 80030, 80031, 80032, 80033, 80034, 80035, 80036, 80037, 80038, 80039, 80040, 80041, 80042, 80043, 80044, 80045, 80046, 80047, 80048, 80049, 80050, 80051, 80052, 80053, 80054, 80055, 80056, 80057, 80058, 80059, 80060, 80061, 80062, 80063, 80064, 80065, 80066, 80067, 80068, 80069, 80070, 80071, 80072, 80073, 80074, 80075, 80076, 80077, 80078, 80079, 80080, 80081, 80082, 80083, 80084, 80085, 80086, 80087, 80088, 80089, 80090, 80091, 80092, 80093, 80094, 80095, 80096, 80097, 80098, 80099, 80100],
  HTTP: [408, 429, 500, 502, 503, 504]
};

const ERROR_CATEGORIES = {
  RATE_LIMIT: 'rate_limit',
  AUTHENTICATION: 'authentication',
  PERMISSION: 'permission',
  VALIDATION: 'validation',
  RESOURCE: 'resource',
  SYSTEM: 'system',
  UNKNOWN: 'unknown'
};

// Add token state tracking
let tokenState = {
  accessToken: null,
  expiryTime: null,
  lastRefreshTime: null,
  refreshCount: 0,
  errors: []
};

// Function to log token state
const logTokenState = () => {
  console.log('🔑 Token State:');
  console.log('   Access Token:', tokenState.token ? 'Present' : 'Missing');

  // Safely format dates
  const formatDate = (date) => {
    if (!date) return 'Never';
    try {
      return new Date(date).toISOString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  console.log('   Last Refresh:', formatDate(tokenState.lastRefresh));
  console.log('   Expiry Time:', formatDate(tokenState.expiryTime));
};

// Function to check if token needs refresh
const shouldRefreshToken = () => {
  if (!tokenState.hasToken || !tokenState.expiryTime) {
    return true;
  }

  try {
    const now = new Date();
    const expiryTime = new Date(tokenState.expiryTime);
    return now >= expiryTime;
  } catch (error) {
    console.error('❌ Error checking token expiry:', error);
    return true; // Refresh token if there's any error
  }
};

// Function to get registration prompt based on step and user
const getRegistrationPrompt = (step, user) => {
  const language = user.language || 'en';
  const prompt = getTranslation(`registration.${step}`, language);
  return prompt
  // return prompt?.replace('{projectName}', config.projectName);
};

// Function to get WhatsApp access token with enhanced error handling
const getWhatsAppAccessToken = async () => {
  try {
    console.log('🔄 Starting getWhatsAppAccessToken function');
    logTokenState();

    // Check if we have a valid token
    if (tokenState.hasToken && !shouldRefreshToken()) {
      console.log('✅ Using existing token');
      return tokenState.token;
    }

    console.log('🔄 No token exists or token expired, refreshing...');
    console.log('🔄 Starting token exchange process');

    // Exchange temporary token for long-lived access token
    const response = await axios.get(
      `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION}/oauth/access_token`,
      {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: process.env.META_CLIENT_ID,
          client_secret: process.env.META_CLIENT_SECRET,
          fb_exchange_token: process.env.META_EXCHANGE_TOKEN
        },
        timeout: 10000
      }
    );

    if (!response.data || !response.data.access_token) {
      throw new Error('Invalid token exchange response');
    }

    // Update token state with the new long-lived token
    const now = new Date();
    const expiryTime = new Date(now.getTime() + (response.data.expires_in * 1000));

    tokenState = {
      token: response.data.access_token,
      hasToken: true,
      lastRefresh: now,
      expiryTime: expiryTime
    };

    console.log('✅ Token exchange successful');
    console.log('   Token expires in:', Math.round(response.data.expires_in / 3600), 'hours');

    return tokenState.token;
  } catch (error) {
    console.error('❌ Error in getWhatsAppAccessToken:', error.message);
    if (error.response) {
      console.error('   Response data:', error.response.data);
      console.error('   Response status:', error.response.status);
    }
    throw error;
  }
};

// Add message queue for failed sends
let messageQueue = [];

console.log('💬', config.projectName, 'Assistant initialized');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const filename = `${Date.now()}_${file.originalname}`;
    console.log(`📁 File will be saved as: ${filename}`);
    cb(null, filename);
  }
});

const upload = multer({ storage }).single('image');

// Function to validate profile updates
const validateProfileUpdates = (updates, user) => {
  const validationErrors = [];

  // Weight validation
  if (updates.weight_kg !== undefined) {
    if (isNaN(updates.weight_kg) || updates.weight_kg <= 0) {
      validationErrors.push('Weight must be a positive number');
    } else if (updates.weight_kg > 500) {
      validationErrors.push('Weight seems unusually high. Please verify the value');
    } else if (user.weight_kg && Math.abs(updates.weight_kg - user.weight_kg) > 50) {
      validationErrors.push('Weight change seems unusually large. Please verify the value');
    }
  }

  // Height validation
  if (updates.height_cm !== undefined) {
    if (isNaN(updates.height_cm) || updates.height_cm <= 0) {
      validationErrors.push('Height must be a positive number');
    } else if (updates.height_cm > 300) {
      validationErrors.push('Height seems unusually high. Please verify the value');
    } else if (user.height_cm && Math.abs(updates.height_cm - user.height_cm) > 30) {
      validationErrors.push('Height change seems unusually large. Please verify the value');
    }
  }

  // Dietary preferences validation
  if (updates.dietaryPreferences) {
    const validPreferences = ['vegetarian', 'vegan', 'pescatarian', 'gluten-free', 'dairy-free', 'keto', 'paleo', 'none'];
    const invalidPreferences = updates.dietaryPreferences.filter(p => !validPreferences.includes(p));
    if (invalidPreferences.length > 0) {
      validationErrors.push(`Invalid dietary preferences: ${invalidPreferences.join(', ')}`);
    }
  }

  // Health goals validation
  if (updates.healthGoals) {
    const validGoals = ['weight-loss', 'muscle-gain', 'maintenance', 'general-health', 'sports-performance', 'medical-condition'];
    const invalidGoals = updates.healthGoals.filter(g => !validGoals.includes(g));
    if (invalidGoals.length > 0) {
      validationErrors.push(`Invalid health goals: ${invalidGoals.join(', ')}`);
    }
  }

  return validationErrors;
};

// Function to create profile update response
const createProfileUpdateResponse = (updates, user) => {
  const language = user.language || 'en';
  const responses = [];

  // Weight update response
  if (updates.weight_kg !== undefined) {
    const weightDiff = user.weight_kg ? updates.weight_kg - user.weight_kg : 0;
    const weightChange = weightDiff > 0 ? 'gained' : 'lost';
    const weightAbs = Math.abs(weightDiff);

    responses.push(getTranslation('profileUpdates.weight.update', language, { weight: updates.weight_kg }));
    if (weightDiff !== 0) {
      responses.push(getTranslation('profileUpdates.weight.change', language, {
        change: weightChange,
        amount: weightAbs
      }));
      if (weightDiff > 0) {
        responses.push(getTranslation('profileUpdates.weight.gain', language));
      } else {
        responses.push(getTranslation('profileUpdates.weight.loss', language));
      }
    }
  }

  // Height update response
  if (updates.height_cm !== undefined) {
    responses.push(getTranslation('profileUpdates.height.update', language, { height: updates.height_cm }));
    if (user.height_cm) {
      responses.push(getTranslation('profileUpdates.height.note', language));
    }
  }

  // Dietary preferences response
  if (updates.dietaryPreferences) {
    const newPreferences = updates.dietaryPreferences.filter(p => !user.dietaryPreferences?.includes(p));
    if (newPreferences.length > 0) {
      responses.push(getTranslation('profileUpdates.dietaryPreferences.update', language, {
        preferences: newPreferences.join(', ')
      }));
      responses.push(getTranslation('profileUpdates.dietaryPreferences.suggestion', language));
    }
  }

  // Health goals response
  if (updates.healthGoals) {
    const newGoals = updates.healthGoals.filter(g => !user.healthGoals?.includes(g));
    if (newGoals.length > 0) {
      responses.push(getTranslation('profileUpdates.healthGoals.update', language, {
        goals: newGoals.join(', ')
      }));
      responses.push(getTranslation('profileUpdates.healthGoals.suggestion', language));
    }
  }

  // Allergies response
  if (updates.allergies) {
    responses.push(getTranslation('profileUpdates.allergies.update', language, {
      allergies: updates.allergies.join(', ')
    }));
    responses.push(getTranslation('profileUpdates.allergies.note', language));
  }

  // General follow-up
  responses.push(getTranslation('profileUpdates.followUp', language));

  return responses.join('\n');
};

// Function to detect and extract profile updates from messages
const detectProfileUpdates = async (message, userId) => {
  const updates = {};
  const user = await User.findById(userId);

  // Weight update detection with more patterns
  const weightPatterns = [
    /(?:my|current|new) weight (?:is|now|changed to) (\d+(?:\.\d+)?)\s*(?:kg|kilos|kilograms)/i,
    /(?:i|i've) (?:weigh|weighed) (\d+(?:\.\d+)?)\s*(?:kg|kilos|kilograms)/i,
    /(?:update|change) (?:my )?weight to (\d+(?:\.\d+)?)\s*(?:kg|kilos|kilograms)/i,
    /(?:correct|fix) (?:my )?weight (?:to|as) (\d+(?:\.\d+)?)\s*(?:kg|kilos|kilograms)/i
  ];

  for (const pattern of weightPatterns) {
    const match = message.match(pattern);
    if (match) {
      updates.weight_kg = parseFloat(match[1]);
      console.log('⚖️ Detected weight update:', updates.weight_kg);
      break;
    }
  }

  // Height update detection with more patterns
  const heightPatterns = [
    /(?:my|current|new) height (?:is|now|changed to) (\d+(?:\.\d+)?)\s*(?:cm|centimeters)/i,
    /(?:i|i'm) (?:am|measure) (\d+(?:\.\d+)?)\s*(?:cm|centimeters)/i,
    /(?:update|change) (?:my )?height to (\d+(?:\.\d+)?)\s*(?:cm|centimeters)/i,
    /(?:correct|fix) (?:my )?height (?:to|as) (\d+(?:\.\d+)?)\s*(?:cm|centimeters)/i
  ];

  for (const pattern of heightPatterns) {
    const match = message.match(pattern);
    if (match) {
      updates.height_cm = parseFloat(match[1]);
      console.log('📏 Detected height update:', updates.height_cm);
      break;
    }
  }

  // Dietary preference updates with more patterns
  const dietaryKeywords = {
    'vegetarian': /(?:i am|i'm|switched to|became|now) (?:a )?vegetarian/i,
    'vegan': /(?:i am|i'm|switched to|became|now) (?:a )?vegan/i,
    'pescatarian': /(?:i am|i'm|switched to|became|now) (?:a )?pescatarian/i,
    'gluten-free': /(?:i am|i'm|switched to|became|now) (?:on a )?gluten-free (?:diet|plan)/i,
    'dairy-free': /(?:i am|i'm|switched to|became|now) (?:on a )?dairy-free (?:diet|plan)/i,
    'keto': /(?:i am|i'm|switched to|became|now) (?:on a )?keto (?:diet|plan)/i,
    'paleo': /(?:i am|i'm|switched to|became|now) (?:on a )?paleo (?:diet|plan)/i
  };

  for (const [preference, pattern] of Object.entries(dietaryKeywords)) {
    if (pattern.test(message)) {
      if (!updates.dietaryPreferences) {
        updates.dietaryPreferences = user.dietaryPreferences || [];
      }
      if (!updates.dietaryPreferences.includes(preference)) {
        updates.dietaryPreferences.push(preference);
      }
      console.log('🥗 Detected dietary preference update:', preference);
    }
  }

  // Health goal updates with more patterns
  const goalKeywords = {
    'weight-loss': /(?:my|new) goal (?:is|changed to|now) (?:losing|to lose) weight/i,
    'muscle-gain': /(?:my|new) goal (?:is|changed to|now) (?:gaining|to gain) muscle/i,
    'maintenance': /(?:my|new) goal (?:is|changed to|now) (?:maintaining|to maintain) (?:weight|current weight)/i,
    'general-health': /(?:my|new) goal (?:is|changed to|now) (?:improving|to improve) (?:general|overall) health/i,
    'sports-performance': /(?:my|new) goal (?:is|changed to|now) (?:improving|to improve) (?:sports|athletic) performance/i
  };

  for (const [goal, pattern] of Object.entries(goalKeywords)) {
    if (pattern.test(message)) {
      if (!updates.healthGoals) {
        updates.healthGoals = user.healthGoals || [];
      }
      if (!updates.healthGoals.includes(goal)) {
        updates.healthGoals.push(goal);
      }
      console.log('🎯 Detected health goal update:', goal);
    }
  }

  // Allergy updates with more patterns
  const allergyPatterns = [
    /(?:i am|i'm) (?:allergic|sensitive) to ([^,.]+)/i,
    /(?:my|new) (?:allergies|sensitivities) (?:are|include) ([^,.]+)/i,
    /(?:add|update) (?:my )?(?:allergies|sensitivities) (?:to|as) ([^,.]+)/i
  ];

  for (const pattern of allergyPatterns) {
    const match = message.match(pattern);
    if (match) {
      const allergies = match[1].split(/\s*,\s*/).map(a => a.trim().toLowerCase());
      updates.allergies = allergies;
      console.log('⚠️ Detected allergy update:', allergies);
      break;
    }
  }

  return updates;
};

// Function to update user profile
const updateUserProfile = async (userId, updates) => {
  if (Object.keys(updates).length > 0) {
    console.log('📝 Updating user profile with:', updates);

    // Validate updates
    const user = await User.findById(userId);
    const validationErrors = validateProfileUpdates(updates, user);

    if (validationErrors.length > 0) {
      console.log('❌ Validation errors:', validationErrors);
      return { success: false, errors: validationErrors };
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    );
    console.log('✅ Profile updated successfully');
    return { success: true, user: updatedUser };
  }
  return { success: false, errors: ['No updates provided'] };
};

// Enhanced system prompt with more personality and structure
const createSystemPrompt = (user) => {
  const language = user.language || 'en';
  const userName = user.name || 'there';

  return getTranslation('systemPrompts.main', language, {
    projectName: config?.projectName,
    assistantName: config?.assistantName,
    name: userName,
    age: user.age || '',
    gender: user.gender || '',
    height: user.height_cm || "",
    weight: user.weight_kg || "",
    language: user.language || 'English',
    dietaryPreferences: user.dietaryPreferences?.join(', ') || 'None specified',
    healthGoals: user.healthGoals?.join(', ') || 'General wellness',
    allergies: user.allergies?.join(', ') || 'None specified',

    reminderPreferences: {
      morning: {
        enabled: user?.reminderPreferences?.morning?.enabled ?? true,
        time: user?.reminderPreferences?.morning?.time || '07:00'
      },
      evening: {
        enabled: user?.reminderPreferences?.evening?.enabled ?? true,
        time: user?.reminderPreferences?.evening?.time || '20:00'
      },
      weekly: {
        enabled: user?.reminderPreferences?.weekly?.enabled ?? true,
        day: user?.reminderPreferences?.weekly?.day || 'Sunday',
        time: user?.reminderPreferences?.weekly?.time || '10:00'
      }
    },

    weightLossGoal: user?.weightLossGoal || "",
    weightLossTimeframe: user?.weightLossTimeframe || "",
    mainGoal: user?.mainGoal || "",
  });
};

// Function to detect image type and create appropriate prompt
const createImagePrompt = (req) => {
  const userMessage = req.body.message?.toLowerCase() || '';
  const language = req.user?.language || 'en';

  if (userMessage.includes('menu') || userMessage.includes('restaurant')) {
    return getTranslation('systemPrompts.imageAnalysis.menu', language);
  } else if (userMessage.includes('fridge') || userMessage.includes('ingredients')) {
    return getTranslation('systemPrompts.imageAnalysis.fridge', language);
  } else if (userMessage.includes('ate') || userMessage.includes('food') || userMessage.includes('meal')) {
    return getTranslation('systemPrompts.imageAnalysis.food', language);
  }

  return getTranslation('systemPrompts.imageAnalysis.default', language);
};

// Add these constants at the top with other constants
const MESSAGE_LIMIT_CONFIG = {
  MAX_MESSAGES: 10,
  RESET_TIME: '00:00:00', // Reset at midnight
  SUBSCRIPTION_MESSAGE: "You've reached your daily message limit of 10 messages. Subscribe to continue chatting! Click here to subscribe: "
};

// Function to check message count and subscription status
const checkMessageLimit = async (user) => {
  const language = user.language || 'en';

  // Check if subscription has expired
  if (user.isSubscribed && user.subscription?.endDate) {
    const now = new Date();
    const endDate = new Date(user.subscription.endDate);

    if (now > endDate) {
      // Update user's subscription status
      user.isSubscribed = false;
      user.subscription.status = 'expired';
      await user.save();

      return {
        canSend: false,
        message: getTranslation('errors.subscriptionExpired', language) + STRIPE_PAYMENT_LINK
      };
    }
  }

  if (user.isSubscribed) {
    return { canSend: true };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const messageCount = await Chat.countDocuments({
    userId: user._id,
    createdAt: { $gte: today }
  });

  console.log(`📊 Message count for user ${user._id}: ${messageCount}/${MESSAGE_LIMIT_CONFIG.MAX_MESSAGES}`);

  if (messageCount >= MESSAGE_LIMIT_CONFIG.MAX_MESSAGES) {
    return {
      canSend: false,
      message: getTranslation('errors.messageLimit', language) + STRIPE_PAYMENT_LINK
    };
  }

  return { canSend: true };
};

// Function to handle registration process
const handleRegistration = async (user, message) => {
  try {
    // Set initial registration step if none found
    if (!user.registrationStep) {
      user.registrationStep = REGISTRATION_STEPS.WELCOME;
      await user.save();
    }

    const lowerMessage = message.toLowerCase();
    let nextStep = user.registrationStep;
    let response = '';

    // Handle initial 'start' message
    if (message === 'start') {
      response = getRegistrationPrompt(REGISTRATION_STEPS.MAIN_GOAL, user);
      nextStep = REGISTRATION_STEPS.MAIN_GOAL;
      user.registrationStep = nextStep;
      await user.save();
      return response;
    }

    switch (user.registrationStep) {
      case REGISTRATION_STEPS.WELCOME:
        response = getRegistrationPrompt(REGISTRATION_STEPS.MAIN_GOAL, user);
        nextStep = REGISTRATION_STEPS.MAIN_GOAL;
        break;

      case REGISTRATION_STEPS.MAIN_GOAL:
        // Get the translated main goal options
        const mainGoalOptions = {
          [WEIGHT_LOSS_GOALS.LOSE_WEIGHT]: getTranslation('registration.main_goal.lose_weight', user.language),
          [WEIGHT_LOSS_GOALS.EAT_HEALTHIER]: getTranslation('registration.main_goal.eat_healthier', user.language),
          [WEIGHT_LOSS_GOALS.BOOST_ENERGY]: getTranslation('registration.main_goal.boost_energy', user.language),
          [WEIGHT_LOSS_GOALS.OTHER]: getTranslation('registration.main_goal.other', user.language)
        };

        // Check for translated options in the message
        let selectedGoal = null;
        for (const [goal, translation] of Object.entries(mainGoalOptions)) {
          if (lowerMessage.includes(translation.toLowerCase())) {
            selectedGoal = goal;
            break;
          }
        }

        // If no translated option found, check for English keywords as fallback
        if (!selectedGoal) {
          if (lowerMessage.includes('lose weight')) {
            selectedGoal = WEIGHT_LOSS_GOALS.LOSE_WEIGHT;
          } else if (lowerMessage.includes('eat healthier')) {
            selectedGoal = WEIGHT_LOSS_GOALS.EAT_HEALTHIER;
          } else if (lowerMessage.includes('boost energy')) {
            selectedGoal = WEIGHT_LOSS_GOALS.BOOST_ENERGY;
          } else {
            selectedGoal = WEIGHT_LOSS_GOALS.OTHER;
          }
        }

        user.mainGoal = selectedGoal;
        response = getRegistrationPrompt(REGISTRATION_STEPS.WEIGHT_LOSS_AMOUNT, user);
        nextStep = REGISTRATION_STEPS.WEIGHT_LOSS_AMOUNT;
        break;

      case REGISTRATION_STEPS.WEIGHT_LOSS_AMOUNT:
        const weightMatch = message.match(/(\d+)\s*(?:kg|kilos?|kilograms?)?/i);
        if (weightMatch) {
          const weight = parseInt(weightMatch[1]);
          if (weight > 0 && weight <= 100) {
            user.weightLossGoal = weight;
            response = getRegistrationPrompt(REGISTRATION_STEPS.WEIGHT_LOSS_TIMEFRAME, user);
            nextStep = REGISTRATION_STEPS.WEIGHT_LOSS_TIMEFRAME;
          } else {
            response = getRegistrationPrompt(REGISTRATION_STEPS.WEIGHT_LOSS_AMOUNT, user) + '\n' +
              getTranslation('registration.weight_loss_amount_error', user.language);
          }
        } else {
          response = getRegistrationPrompt(REGISTRATION_STEPS.WEIGHT_LOSS_AMOUNT, user) + '\n' +
            getTranslation('registration.weight_loss_amount_error', user.language);
        }
        break;

      case REGISTRATION_STEPS.WEIGHT_LOSS_TIMEFRAME:
        if (lowerMessage.includes('1 month') || lowerMessage.includes('1 month')) {
          user.weightLossTimeframe = WEIGHT_LOSS_TIMEFRAMES.ONE_MONTH;
        } else if (lowerMessage.includes('3 month') || lowerMessage.includes('three month')) {
          user.weightLossTimeframe = WEIGHT_LOSS_TIMEFRAMES.THREE_MONTHS;
        } else if (lowerMessage.includes('6 month') || lowerMessage.includes('six month')) {
          user.weightLossTimeframe = WEIGHT_LOSS_TIMEFRAMES.SIX_MONTHS;
        } else if (lowerMessage.includes('more than 6') || lowerMessage.includes('more than six')) {
          user.weightLossTimeframe = WEIGHT_LOSS_TIMEFRAMES.MORE_THAN_SIX;
        } else {
          response = getRegistrationPrompt(REGISTRATION_STEPS.WEIGHT_LOSS_TIMEFRAME, user);
          break;
        }

        // Add personalized advice based on weight loss goal and timeframe
        const timeframeText = {
          [WEIGHT_LOSS_TIMEFRAMES.ONE_MONTH]: '1 month',
          [WEIGHT_LOSS_TIMEFRAMES.THREE_MONTHS]: '3 months',
          [WEIGHT_LOSS_TIMEFRAMES.SIX_MONTHS]: '6 months',
          [WEIGHT_LOSS_TIMEFRAMES.MORE_THAN_SIX]: 'more than 6 months'
        }[user.weightLossTimeframe];

        response = getTranslation('registration.weight_loss_advice', user.language)
          .replace('{amount}', user.weightLossGoal)
          .replace('{timeframe}', timeframeText);

        response += '\n\n' + getRegistrationPrompt(REGISTRATION_STEPS.MEALS_PER_DAY, user);
        nextStep = REGISTRATION_STEPS.MEALS_PER_DAY;
        break;

      case REGISTRATION_STEPS.MEALS_PER_DAY:
        if (lowerMessage.includes('2') || lowerMessage.includes('two')) {
          user.mealsPerDay = MEALS_PER_DAY_OPTIONS.TWO;
          response = getTranslation('registration.meals_advice.two', user.language);
        } else if (lowerMessage.includes('3') || lowerMessage.includes('three')) {
          user.mealsPerDay = MEALS_PER_DAY_OPTIONS.THREE;
          response = getTranslation('registration.meals_advice.three', user.language);
        } else if (lowerMessage.includes('4') || lowerMessage.includes('four') || lowerMessage.includes('more')) {
          user.mealsPerDay = MEALS_PER_DAY_OPTIONS.FOUR_OR_MORE;
          response = getTranslation('registration.meals_advice.four_or_more', user.language);
        } else {
          response = getRegistrationPrompt(REGISTRATION_STEPS.MEALS_PER_DAY, user);
          break;
        }

        response += '\n\n' + getRegistrationPrompt(REGISTRATION_STEPS.FREE_QUESTION, user);
        nextStep = REGISTRATION_STEPS.FREE_QUESTION;
        break;

      case REGISTRATION_STEPS.FREE_QUESTION:
        // Store the user's question
        user.freeQuestion = message;
        response = getTranslation('registration.session_end', user.language);
        nextStep = REGISTRATION_STEPS.NAME; // Continue with standard registration
        break;

      case REGISTRATION_STEPS.NAME:
        console.log('🎯 Processing NAME step');
        if (message.length < 2) {
          console.log('⚠️ Name too short');
          response = getTranslation('registration.nameError', user.language);
        } else {
          console.log('✅ Valid name received');
          user.name = message;
          nextStep = REGISTRATION_STEPS.AGE;
          response = getTranslation('registration.age', user.language);
        }
        break;

      case REGISTRATION_STEPS.AGE:
        console.log('🎯 Processing AGE step');
        const age = parseInt(message);
        if (isNaN(age) || age < 13 || age > 120) {
          console.log('⚠️ Invalid age');
          response = getTranslation('registration.ageError', user.language);
        } else {
          console.log('✅ Valid age received');
          user.age = age;
          nextStep = REGISTRATION_STEPS.GENDER;
          response = getTranslation('registration.gender', user.language);
        }
        break;

      case REGISTRATION_STEPS.GENDER:
        console.log('🎯 Processing GENDER step');
        const gender = message.toLowerCase();
        if (!['male', 'female', 'other'].includes(gender)) {
          console.log('⚠️ Invalid gender');
          response = getTranslation('registration.genderError', user.language);
        } else {
          console.log('✅ Valid gender received');
          user.gender = gender;
          nextStep = REGISTRATION_STEPS.HEIGHT;
          response = getTranslation('registration.height', user.language);
        }
        break;

      case REGISTRATION_STEPS.HEIGHT:
        console.log('🎯 Processing HEIGHT step');
        const height = parseFloat(message);
        if (isNaN(height) || height < 100 || height > 250) {
          console.log('⚠️ Invalid height');
          response = getTranslation('registration.heightError', user.language);
        } else {
          console.log('✅ Valid height received');
          user.height_cm = height;
          nextStep = REGISTRATION_STEPS.CURRENT_WEIGHT;
          response = getTranslation('registration.currentWeight', user.language);
        }
        break;

      case REGISTRATION_STEPS.CURRENT_WEIGHT:
        console.log('🎯 Processing CURRENT_WEIGHT step');
        const currentWeight = parseFloat(message);
        if (isNaN(currentWeight) || currentWeight < 30 || currentWeight > 300) {
          console.log('⚠️ Invalid weight');
          response = getTranslation('registration.weightError', user.language);
        } else {
          console.log('✅ Valid weight received');
          user.weight_kg = currentWeight;
          nextStep = REGISTRATION_STEPS.TARGET_WEIGHT;
          response = getTranslation('registration.targetWeight', user.language);
        }
        break;

      case REGISTRATION_STEPS.TARGET_WEIGHT:
        console.log('🎯 Processing TARGET_WEIGHT step');
        const targetWeightMatch = message.match(/(\d+(\.\d+)?)\s*(?:kg|kilos?|kilograms?)?/i);
        const targetWeight = targetWeightMatch ? parseFloat(targetWeightMatch[1]) : NaN;
        if (isNaN(targetWeight) || targetWeight < 1 || targetWeight > 300) {
          console.log('⚠️ Invalid target weight');
          response = getTranslation('registration.weightError', user.language);
        } else {
          console.log('✅ Valid target weight received');
          user.targetWeight_kg = targetWeight;
          nextStep = REGISTRATION_STEPS.DIETARY_PREFERENCES;
          response = getTranslation('registration.dietaryPreferences', user.language);
        }
        break;

      case REGISTRATION_STEPS.DIETARY_PREFERENCES:
        console.log('🎯 Processing DIETARY_PREFERENCES step');
        const preferences = message.toLowerCase().split(',').map(p => p.trim());
        const validPreferences = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'none'];
        const invalidPreferences = preferences.filter(p => !validPreferences.includes(p));

        if (invalidPreferences.length > 0) {
          console.log('⚠️ Invalid dietary preferences');
          response = getTranslation('registration.dietaryPreferencesError', user.language);
        } else {
          console.log('✅ Valid dietary preferences received');
          user.dietaryPreferences = preferences;
          nextStep = REGISTRATION_STEPS.ENGAGEMENT_FREQUENCY;
          response = getTranslation('registration.engagementFrequency', user.language);
        }
        break;

      case REGISTRATION_STEPS.ENGAGEMENT_FREQUENCY:
        console.log('🎯 Processing ENGAGEMENT_FREQUENCY step');
        const frequency = message.toLowerCase().trim();
        const lang = user.language || 'en';
        // Multilingual keyword mapping
        const frequencyKeywords = {
          en: {
            daily: ['daily', 'every day'],
            weekly: ['weekly', 'week'],
            monthly: ['monthly', 'month'],
            asNeeded: ['as needed', 'only when needed', 'when i want', 'when needed', 'need', 'want']
          },
          es: {
            daily: ['diario', 'cada día', 'todos los días'],
            weekly: ['semanal', 'semana'],
            monthly: ['mensual', 'mes'],
            asNeeded: ['cuando sea necesario', 'solo cuando lo necesite', 'cuando quiera', 'cuando lo necesite', 'necesite', 'quiera']
          },
          fr: {
            daily: ['quotidien', 'chaque jour', 'tous les jours'],
            weekly: ['hebdomadaire', 'semaine'],
            monthly: ['mensuel', 'mois'],
            asNeeded: ['au besoin', 'seulement si nécessaire', 'quand je veux', 'quand nécessaire', 'besoin', 'veux']
          },
          de: {
            daily: ['täglich', 'jeden tag', 'alle tage'],
            weekly: ['wöchentlich', 'woche'],
            monthly: ['monatlich', 'monat'],
            asNeeded: ['bei bedarf', 'nur wenn nötig', 'wenn ich will', 'wenn nötig', 'bedarf', 'will']
          },
          hi: {
            daily: ['रोज़', 'हर दिन', 'प्रतिदिन'],
            weekly: ['साप्ताहिक', 'सप्ताह'],
            monthly: ['मासिक', 'महीना'],
            asNeeded: ['जब जरूरत हो', 'आवश्यकतानुसार', 'जब चाहूं', 'जरूरत', 'चाहूं']
          },
          pa: {
            daily: ['ਰੋਜ਼ਾਨਾ', 'ਹਰ ਰੋਜ਼', 'ਹਰ ਦਿਨ'],
            weekly: ['ਹਫਤਾਵਾਰੀ', 'ਹਫਤਾ'],
            monthly: ['ਮਾਸਿਕ', 'ਮਹੀਨਾ'],
            asNeeded: ['ਲੋੜ ਪੈਣ ਤੇ', 'ਜਦੋਂ ਲੋੜ ਹੋਵੇ', 'ਜਦੋਂ ਚਾਹੀਦਾ', 'ਲੋੜ', 'ਚਾਹੀਦਾ']
          },
          it: {
            daily: ['giornaliero', 'ogni giorno', 'tutti i giorni'],
            weekly: ['settimanale', 'settimana'],
            monthly: ['mensile', 'mese'],
            asNeeded: ['al bisogno', 'solo se necessario', 'quando voglio', 'quando necessario', 'bisogno', 'voglio']
          }
        };
        const keywords = frequencyKeywords[lang] || frequencyKeywords['en'];
        let matchedFrequency = null;
        if (keywords.daily.some(k => frequency.includes(k))) {
          matchedFrequency = 'daily';
        } else if (keywords.weekly.some(k => frequency.includes(k))) {
          matchedFrequency = 'weekly';
        } else if (keywords.monthly.some(k => frequency.includes(k))) {
          matchedFrequency = 'monthly';
        } else if (keywords.asNeeded.some(k => frequency.includes(k))) {
          matchedFrequency = 'as needed';
        }
        if (!matchedFrequency) {
          console.log('⚠️ Could not understand engagement frequency');
          response = getTranslation('registration.engagementFrequencyError', user.language);
        } else {
          console.log('✅ Valid engagement frequency received:', matchedFrequency);
          user.engagementFrequency = matchedFrequency;
          nextStep = REGISTRATION_STEPS.PERSONALIZATION;
          response = getTranslation('registration.personalization', user.language);
        }
        break;

      case REGISTRATION_STEPS.PERSONALIZATION:
        console.log('🎯 Processing PERSONALIZATION step');
        const personalization = message.toLowerCase();
        if (!['yes', 'no'].includes(personalization)) {
          console.log('⚠️ Invalid personalization choice');
          response = getTranslation('registration.personalizationError', user.language);
        } else {
          console.log('✅ Valid personalization choice received');
          user.personalizationEnabled = personalization === 'yes';
          nextStep = REGISTRATION_STEPS.COMPLETE;
          response = getTranslation('registration.complete', user.language);
        }
        break;

      default:
        console.log('⚠️ Unknown registration step');
        response = getTranslation('errors.registrationError', user.language);
    }

    // Update user's registration step and save only once
    user.registrationStep = nextStep;
    await user.save();

    return response;
  } catch (error) {
    console.error('Error in handleRegistration:', error);
    throw error;
  }
};

// Function to detect emotional state
const detectEmotionalState = (message) => {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('struggling') || lowerMessage.includes('hard') || lowerMessage.includes('difficult')) {
    return 'struggling';
  }
  if (lowerMessage.includes('not losing') || lowerMessage.includes('no progress') || lowerMessage.includes('stuck')) {
    return 'notLosing';
  }
  if (lowerMessage.includes('quit') || lowerMessage.includes('give up') || lowerMessage.includes('stop')) {
    return 'wantingToQuit';
  }

  return null;
};

// Function to handle emotional support
const handleEmotionalSupport = async (user, emotionalState) => {
  const language = user.language || 'en';
  const messages = getTranslation(`emotionalSupport.${emotionalState}`, language);
  return messages[Math.floor(Math.random() * messages.length)];
};

// Function to calculate progress
const calculateProgress = (user) => {
  if (!user.weight_kg || !user.targetWeight_kg) {
    return null;
  }

  const currentWeight = user.weight_kg;
  const targetWeight = user.targetWeight_kg;
  const startWeight = user.startWeight_kg || currentWeight;

  const totalToLose = Math.abs(startWeight - targetWeight);
  const currentProgress = Math.abs(startWeight - currentWeight);
  const progressPercentage = (currentProgress / totalToLose) * 100;

  return {
    currentWeight,
    targetWeight,
    progressPercentage: Math.min(progressPercentage, 100),
    remainingWeight: Math.abs(currentWeight - targetWeight)
  };
};

// Function to send progress update
const sendProgressUpdate = async (user) => {
  const language = user.language || 'en';
  const progress = calculateProgress(user);

  if (!progress) {
    return getTranslation('progress.noData', language);
  }

  const messages = [];

  // Add progress summary
  messages.push(getTranslation('progress.summary', language, {
    current: progress.currentWeight,
    target: progress.targetWeight,
    percentage: Math.round(progress.progressPercentage)
  }));

  // Add motivational message based on progress
  if (progress.progressPercentage >= 75) {
    messages.push(getTranslation('progress.almostThere', language));
  } else if (progress.progressPercentage >= 50) {
    messages.push(getTranslation('progress.halfway', language));
  } else if (progress.progressPercentage >= 25) {
    messages.push(getTranslation('progress.goodStart', language));
  } else {
    messages.push(getTranslation('progress.justStarted', language));
  }

  // Add next steps suggestion
  messages.push(getTranslation('progress.nextSteps', language));

  return messages.join('\n\n');
};

// Function to send follow-up message
const sendFollowUpMessage = async (user, type) => {
  const language = user.language || 'en';
  const messages = getTranslation(`followUps.${type}`, language);
  const message = messages[Math.floor(Math.random() * messages.length)];

  // Replace {name} placeholder with user's name
  return message.replace('{name}', user.name);
};

// Function to schedule follow-ups
const scheduleFollowUps = async (user) => {
  const language = user.language || 'en';

  // Schedule morning message (7 AM)
  const morningTime = new Date();
  morningTime.setHours(7, 0, 0, 0);
  if (new Date() < morningTime) {
    setTimeout(async () => {
      try {
        const message = await sendFollowUpMessage(user, 'morning');
        await sendWhatsAppMessage(user.phoneNumber, message);
      } catch (error) {
        console.error('❌ Failed to send morning message:', error);
      }
    }, morningTime - new Date());
  }

  // Schedule evening message (8 PM)
  const eveningTime = new Date();
  eveningTime.setHours(20, 0, 0, 0);
  if (new Date() < eveningTime) {
    setTimeout(async () => {
      try {
        const message = await sendFollowUpMessage(user, 'evening');
        await sendWhatsAppMessage(user.phoneNumber, message);
      } catch (error) {
        console.error('❌ Failed to send evening message:', error);
      }
    }, eveningTime - new Date());
  }

  // Schedule weekly message (Sunday at 10 AM)
  const now = new Date();
  const weeklyTime = new Date();
  weeklyTime.setHours(10, 0, 0, 0);
  weeklyTime.setDate(weeklyTime.getDate() + (7 - weeklyTime.getDay()));
  if (now < weeklyTime) {
    setTimeout(async () => {
      try {
        const message = await sendFollowUpMessage(user, 'weekly');
        await sendWhatsAppMessage(user.phoneNumber, message);
      } catch (error) {
        console.error('❌ Failed to send weekly message:', error);
      }
    }, weeklyTime - now);
  }
};

// Add language detection function
const detectLanguageChange = (message) => {
  const languagePatterns = {
    'en': /(?:change|switch|set) (?:language|lang) (?:to )?(?:english|en)/i,
    'es': /(?:change|switch|set) (?:language|lang) (?:to )?(?:spanish|español|es)/i,
    'fr': /(?:change|switch|set) (?:language|lang) (?:to )?(?:french|français|fr)/i,
    'de': /(?:change|switch|set) (?:language|lang) (?:to )?(?:german|deutsch|de)/i,
    'hi': /(?:change|switch|set) (?:language|lang) (?:to )?(?:hindi|हिंदी|hi)/i,
    'pa': /(?:change|switch|set) (?:language|lang) (?:to )?(?:punjabi|ਪੰਜਾਬੀ|pa)/i
  };

  for (const [lang, pattern] of Object.entries(languagePatterns)) {
    if (pattern.test(message)) {
      return lang;
    }
  }
  return null;
};

// Add language change handler
const handleLanguageChange = async (user, newLanguage) => {
  try {
    user.language = newLanguage;
    await user.save();

    const languageNames = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'hi': 'Hindi',
      'pa': 'Punjabi'
    };

    return getTranslation('languageChanged', newLanguage, {
      language: languageNames[newLanguage]
    });
  } catch (error) {
    console.error('❌ Error changing language:', error);
    return getTranslation('errors.languageChangeError', user.language);
  }
};

// Add timezone setting command handler
const handleTimezoneCommand = async (user, message) => {
  const language = user.language || 'en';

  // Check if user is asking to change timezone
  if (message.toLowerCase().includes('timezone') || message.toLowerCase().includes('time zone')) {
    // If message contains a timezone, try to set it
    const timezoneMatch = message.match(/([A-Za-z_]+\/[A-Za-z_]+)/);
    if (timezoneMatch) {
      const newTimezone = timezoneMatch[1];
      if (validateTimezone(newTimezone)) {
        const timezoneInfo = getTimezoneInfo(newTimezone);
        user.timezone = timezoneInfo;
        await user.save();

        return getTranslation('timezone.changed', language, {
          timezone: newTimezone,
          currentTime: timezoneInfo.currentTime,
          currentDate: timezoneInfo.currentDate
        });
      }
    }

    // If no valid timezone found, show available timezones
    const timezones = getAllTimezones();
    const commonTimezones = timezones.filter(tz =>
      tz.includes('America/') ||
      tz.includes('Europe/') ||
      tz.includes('Asia/') ||
      tz.includes('Australia/')
    );

    return getTranslation('timezone.list', language, {
      timezones: commonTimezones.slice(0, 10).join('\n'),
      currentTimezone: user.timezone.name,
      currentTime: user.timezone.currentTime
    });
  }

  return null;
};

// Function to format user profile information
const formatUserProfile = (user, language) => {
  const profileInfo = [];

  // Basic Information
  profileInfo.push(`👤 *Basic Information*\nName: ${user.name}\nAge: ${user.age}\nGender: ${user.gender}\nLanguage: ${user.language}`);

  // Physical Information
  profileInfo.push(`📏 *Physical Information*\nHeight: ${user.height_cm} cm\nWeight: ${user.weight_kg} kg\nTarget Weight: ${user.targetWeight_kg || 'Not set'} kg`);

  // Health Information
  profileInfo.push(`🏥 *Health Information*\nDietary Preferences: ${user.dietaryPreferences?.join(', ') || 'None'}\nHealth Goals: ${user.healthGoals?.join(', ') || 'None'}\nAllergies: ${user.allergies?.join(', ') || 'None'}`);

  // Preferences
  profileInfo.push(`⚙️ *Preferences*\nEngagement Frequency: ${user.engagementFrequency}\nNotifications: ${user.preferences.notifications ? 'Enabled' : 'Disabled'}\nPersonalization: ${user.preferences.personalization ? 'Enabled' : 'Disabled'}`);

  // Reminder Settings
  profileInfo.push(`⏰ *Reminder Settings*\nMorning: ${user.reminderPreferences.morning.enabled ? user.reminderPreferences.morning.time : 'Disabled'}\nEvening: ${user.reminderPreferences.evening.enabled ? user.reminderPreferences.evening.time : 'Disabled'}\nWeekly: ${user.reminderPreferences.weekly.enabled ? `${user.reminderPreferences.weekly.day} at ${user.reminderPreferences.weekly.time}` : 'Disabled'}`);

  // Timezone
  profileInfo.push(`🌍 *Timezone*\nCurrent Timezone: ${user.timezone.name}\nCurrent Time: ${user.timezone.currentTime}\nCurrent Date: ${user.timezone.currentDate}`);

  // Add instructions for updating
  profileInfo.push(`\n📝 *How to Update Your Profile*\nTo update any information, simply send a message like:\n- "Update my weight to 70 kg"\n- "Change my height to 175 cm"\n- "Set my dietary preferences to vegetarian"\n- "Update my health goals to weight-loss"\n- "Change morning reminder to 8:00"\n- "Set evening reminder to 21:00"`);

  return profileInfo.join('\n\n');
};

// Function to handle profile update requests
const handleProfileUpdateRequest = async (user, message) => {
  const lowerMessage = message.toLowerCase();

  // Check for specific update requests
  if (lowerMessage.includes('update') || lowerMessage.includes('change') || lowerMessage.includes('set')) {
    // Weight update
    if (lowerMessage.includes('weight')) {
      const weightMatch = message.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilos|kilograms)/i);
      if (weightMatch) {
        const newWeight = parseFloat(weightMatch[1]);
        if (newWeight >= 30 && newWeight <= 300) {
          user.weight_kg = newWeight;
          await user.save();
          return `✅ Your weight has been updated to ${newWeight} kg.`;
        }
        return '❌ Invalid weight. Please enter a weight between 30 and 300 kg.';
      }
    }

    // Height update
    if (lowerMessage.includes('height')) {
      const heightMatch = message.match(/(\d+(?:\.\d+)?)\s*(?:cm|centimeters)/i);
      if (heightMatch) {
        const newHeight = parseFloat(heightMatch[1]);
        if (newHeight >= 100 && newHeight <= 250) {
          user.height_cm = newHeight;
          await user.save();
          return `✅ Your height has been updated to ${newHeight} cm.`;
        }
        return '❌ Invalid height. Please enter a height between 100 and 250 cm.';
      }
    }

    // Dietary preferences update
    if (lowerMessage.includes('diet') || lowerMessage.includes('dietary')) {
      const preferences = ['vegetarian', 'vegan', 'pescatarian', 'gluten-free', 'dairy-free', 'keto', 'paleo'];
      const foundPreferences = preferences.filter(p => lowerMessage.includes(p));
      if (foundPreferences.length > 0) {
        user.dietaryPreferences = foundPreferences;
        await user.save();
        return `✅ Your dietary preferences have been updated to: ${foundPreferences.join(', ')}.`;
      }
    }

    // Health goals update
    if (lowerMessage.includes('goal') || lowerMessage.includes('goals')) {
      const goals = ['weight-loss', 'muscle-gain', 'maintenance', 'general-health', 'sports-performance'];
      const foundGoals = goals.filter(g => lowerMessage.includes(g.replace('-', ' ')));
      if (foundGoals.length > 0) {
        user.healthGoals = foundGoals;
        await user.save();
        return `✅ Your health goals have been updated to: ${foundGoals.join(', ')}.`;
      }
    }

    // Reminder preferences update
    if (lowerMessage.includes('reminder') || lowerMessage.includes('reminders')) {
      if (lowerMessage.includes('morning')) {
        const timeMatch = message.match(/(\d{1,2}):(\d{2})/);
        if (timeMatch) {
          user.reminderPreferences.morning.time = `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`;
          await user.save();
          return `✅ Your morning reminder has been set to ${user.reminderPreferences.morning.time}.`;
        }
      }
      if (lowerMessage.includes('evening')) {
        const timeMatch = message.match(/(\d{1,2}):(\d{2})/);
        if (timeMatch) {
          user.reminderPreferences.evening.time = `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`;
          await user.save();
          return `✅ Your evening reminder has been set to ${user.reminderPreferences.evening.time}.`;
        }
      }
    }
  }

  return null;
};

// Add email configuration
const emailConfig = {
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
};

// Create email transporter
const transporter = nodemailer.createTransport(emailConfig);

// Function to generate verification token
const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Function to send verification email
const sendVerificationEmail = async (user) => {
  const token = generateVerificationToken();
  const expires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  user.emailVerificationToken = token;
  user.emailVerificationExpires = expires;
  await user.save();

  const verificationUrl = `${process.env.APP_URL}/verify-email/${token}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Verify your email address',
    html: `
      <h1>Email Verification</h1>
      <p>Please click the link below to verify your email address:</p>
      <a href="${verificationUrl}">${verificationUrl}</a>
      <p>This link will expire in 24 hours.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    return false;
  }
};

// Function to handle email verification
const handleEmailVerification = async (token) => {
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: Date.now() }
  });

  if (!user) {
    return false;
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  // Send WhatsApp notification about successful verification
  try {
    const language = user.language || 'en';
    const verificationMessage = getTranslation('email.verificationSuccess', language, {
      email: user.email
    });
    await sendWhatsAppMessage(user.phoneNumber, verificationMessage);
    console.log('✅ WhatsApp notification sent for email verification');
  } catch (error) {
    console.error('❌ Failed to send WhatsApp notification:', error);
  }

  return true;
};

// Function to handle email-related commands
const handleEmailCommand = async (user, message) => {
  const lowerMessage = message.toLowerCase();
  const language = user.language || 'en';

  // Update email
  if (lowerMessage.includes('update my email') || lowerMessage.includes('change my email') || lowerMessage.includes('set my email')) {
    const emailMatch = message.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      const newEmail = emailMatch[0];
      try {
        user.email = newEmail;
        user.emailVerified = false;
        await user.save();

        // Send verification email
        const emailSent = await sendVerificationEmail(user);
        if (emailSent) {
          return getTranslation('email.updateSuccess', language, { email: newEmail });
        } else {
          return getTranslation('email.verificationError', language);
        }
      } catch (error) {
        if (error.code === 11000) {
          return getTranslation('email.alreadyExists', language);
        }
        return getTranslation('email.updateError', language);
      }
    }
    return getTranslation('email.invalidFormat', language);
  }

  // Check verification status
  if (lowerMessage.includes('is my email verified') || lowerMessage.includes('email verification status')) {
    if (!user.email) {
      return getTranslation('email.notSet', language);
    }
    return getTranslation('email.verificationStatus', language, {
      email: user.email,
      status: user.emailVerified ? 'verified' : 'not verified'
    });
  }

  // Request verification
  if (lowerMessage.includes('verify my email') || lowerMessage.includes('send verification')) {
    if (!user.email) {
      return getTranslation('email.notSet', language);
    }
    if (user.emailVerified) {
      return getTranslation('email.alreadyVerified', language);
    }

    const emailSent = await sendVerificationEmail(user);
    if (emailSent) {
      return getTranslation('email.verificationSent', language);
    }
    return getTranslation('email.verificationError', language);
  }

  // Resend verification
  if (lowerMessage.includes('resend verification')) {
    if (!user.email) {
      return getTranslation('email.notSet', language);
    }
    if (user.emailVerified) {
      return getTranslation('email.alreadyVerified', language);
    }

    const emailSent = await sendVerificationEmail(user);
    if (emailSent) {
      return getTranslation('email.verificationResent', language);
    }
    return getTranslation('email.verificationError', language);
  }

  return null;
};

// Add this function near the top with other utility functions
const isTransientError = (error) => {
  return error.response && error.response.status >= 500;
};

const analyzeImage = async (imageId, image, message, user) => {

  let tokenUsage = {
    prompt_tokens : 0,
    completion_tokens : 0,
    total_tokens : 0
  }

  try {
    console.log('🖼️ Starting image analysis for ID:', imageId);

    // Get WhatsApp access token
    const accessToken = await getWhatsAppAccessToken();
    if (!accessToken) {
      throw new Error('Unable to authenticate with WhatsApp');
    }

    // Get media URL using the access token
    const mediaResponse = await axios.get(
      `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION}/${imageId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );

    if (!mediaResponse.data || !mediaResponse.data.url) {
      throw new Error('Unable to retrieve image from WhatsApp');
    }

    // Download media using the access token
    const mediaUrl = mediaResponse.data.url;
    const mediaData = await axios.get(mediaUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      responseType: 'arraybuffer'
    });

    // Convert to base64
    // const base64Image = Buffer.from(mediaData.data).toString('base64');
    // const imageUrl = `data:image/jpeg;base64,${base64Image}`;


    const mediaBuffer = mediaData.data;
    const result = await uploadToCloudinary(mediaBuffer, imageId);
    const imageUrl = result?.secure_url;

    // save chat
    const chatEntry = new Chat({
      role : 'user',
      userId: user._id,
      whatsappMessageId: message?.id,
      userMessage: image?.caption || "",
      timestamp: new Date(),
      messageType: "image",
      imageData : {
        path : imageUrl
      },
    });
    await chatEntry.save();

    const formattedPhoneNumber = user?.phoneNumber?.startsWith('+') ? user?.phoneNumber : `+${user?.phoneNumber}`;

    // send message
    if(user?.ai_response_enabled !== false) await sendHoldingMessage(user, formattedPhoneNumber)
   
      // Analyze with OpenAI Vision
    console.log('🤖 Sending image to OpenAI for analysis');
    const imageAnalysePrompt = await getPromptBykey({ key : 'image_analysis', user, userMessage : image?.caption})
    // const completion = await openai.chat.completions.create({
    //   model: "gpt-4o-mini",
    //   messages: [
    //     {
    //       role: "system",
    //       // content: "You are a helpful AI assistant that analyzes images. Focus on identifying food items, their nutritional content, and providing health-related insights. Be specific about what you see and provide actionable advice."
    //       // content: imageAnalysePrompt(user)
    //       content : imageAnalysePrompt,
    //     },
    //     {
    //       role: "user",
    //       content: [
    //         // {
    //         //   type: "text",
    //         //   text: "Please analyze this image and provide detailed information about what you see, focusing on health and nutrition aspects. Include estimated calories if possible."
    //         // },
    //         {
    //           type: "text",
    //           text: image?.caption || ""
    //         },
    //         {
    //           type: "image_url",
    //           image_url: {
    //             url: imageUrl
    //           }
    //         }
    //       ]
    //     }
    //   ],
    //   max_tokens: 1000
    // });

    // let aiReply = completion.choices[0].message.content;
    // aiReply = aiReply.replace(/\n\n/g, '\n'); // Replace double newlines with single newlines
    // aiReply = aiReply.replace(/Message \d+:/g, ''); // Remove any "Message X:" prefixes
    // aiReply = aiReply.replace(/---/g, ''); // Remove any message separators

    // Normalize message formatting
    // aiReply = normalizeMessageFormatting(aiReply);
    // aiReply = aiReply.replace(/【\d+:\d+†.*?】/gu, '').trim();

    // return {
    //   success: true,
    //   analysis: aiReply,
    //   path: imageUrl
    // };

    // const systemPrompt = createSystemPrompt(user);

    let threadId = user?.threadId || ''
    if (!threadId) {
      threadId = await createThreadIdForUser()
      await saveUserThreadId(user?._id, threadId)
    }

    await openai.beta.threads.messages.create(threadId, {
      role: 'user',
      content: [
        {
          type: 'text',
          text : image?.caption || "Please analyze this image and provide detailed information about what you see, focusing on health and nutrition aspects. Include estimated calories if possible."  
        },
        {
          type: 'image_url',
          image_url: {
            url: imageUrl
          }
        }
      ]
    });

    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: config.AI_ASSISTANT_ID,
      // instructions: systemPrompt + profileUpdatePrompt + assistentGuidelines + imageAnalyseGuidelines + "\n\nImportant: Keep your response in a single message. Do not split the response into multiple messages. Use single asterisks (*) for bold text, not double asterisks (**)."
      // instructions: imageAnalyseGuidelines + "\n\nImportant: Keep your response in a single message. Do not split the response into multiple messages. Use single asterisks (*) for bold text, not double asterisks (**)."
      instructions : imageAnalysePrompt
    });

    // let runStatus;
    // do {
    //   await new Promise(resolve => setTimeout(resolve, 1500));
    //   runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    // } while (runStatus.status !== 'completed');

    const runStatus = await waitForRunCompletion(threadId, run.id);
    if (runStatus?.status === 'completed') {
      const responseMessages = await openai.beta.threads.messages.list(threadId);
      const lastMessage = responseMessages.data[0];

      let aiReply = lastMessage.content[0].text.value;

      const completedRun = await openai.beta.threads.runs.retrieve(threadId, run.id);
      tokenUsage = completedRun?.usage  
      const cost = (config.inputTokenCost * tokenUsage.prompt_tokens) + (config.outputTokenCost * tokenUsage.completion_tokens) || 0

      try{
        await Promise.all([
          Chat.findByIdAndUpdate(chatEntry._id, { tokenUsage }),
          TokenUsage.create({ 
            userId : user?._id, 
            chatId : chatEntry._id,
            promptTokens : tokenUsage.prompt_tokens,
            completionTokens : tokenUsage.completion_tokens,
            totalTokens : tokenUsage.total_tokens,
            cost
          })
        ])
      }catch(error){
        console.log("error", error?.message)
      }
   

      return {
        success: true,
        analysis: aiReply,
        path: imageUrl
      };
    }

  } catch (error) {
    const threadId = await createThreadIdForUser()
    await saveUserThreadId(user?._id, threadId)
    console.error('❌ Error analyzing image:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }

    // Return a user-friendly error message
    return {
      success: false,
      usedTokne : tokenUsage,
      error: "I'm having trouble analyzing your image right now. Please try sending it again in a moment. If the problem persists, you can try sending a different image or describe what you'd like me to analyze."
    };
  }
};

// Add this function near the top with other utility functions
const normalizeMessageFormatting = (message) => {
  // Replace double asterisks with single asterisks for bold text
  message = message.replace(/\*\*(.*?)\*\*/g, '*$1*');

  // Remove any triple or more asterisks
  message = message.replace(/\*\*\*(.*?)\*\*\*/g, '*$1*');

  // Ensure proper spacing around asterisks
  message = message.replace(/\*(\s+)/g, '*$1'); // Space after opening asterisk
  message = message.replace(/(\s+)\*/g, '$1*'); // Space before closing asterisk

  return message;
};

// Function to process user message with OpenAI
const processUserMessage = async (user, message, hasImage, imageDetails, isReplied, id) => {
 
  let prompt_tokens = 0;
  let completion_tokens = 0;
  let total_tokens = 0

  try {
    console.log('🤖 Starting message processing');
    console.log('📝 User message:', message);

    // If we have image analysis results, return them directly
    if (hasImage && imageDetails) {
      if (!imageDetails.success) {
        return {
          aiReply: imageDetails.error,
          chatEntry: {
            userMessage: message,
            aiReply: imageDetails.error,
            timestamp: new Date(),
            messageType: 'image',
            imageData: {
              filename: imageDetails.filename,
              path: imageDetails.path,
              size: imageDetails.size,
              mimetype: imageDetails.mimetype,
              analysis: imageDetails.analysis
            }
          }
        };
      }

      // Format the image analysis response with user's name
      const userName = user.name || 'there';
      // const formattedResponse = normalizeMessageFormatting(`*Image Analysis* 📸\n\n${imageDetails.analysis}\n\nHow else can I help you today, ${userName}? 😊`);
      const formattedResponse = normalizeMessageFormatting(imageDetails.analysis);

      return {
        aiReply: formattedResponse,
        chatEntry: {
          userMessage: message,
          aiReply: formattedResponse,
          timestamp: new Date(),
          messageType: 'image',
          imageData: {
            filename: imageDetails.filename,
            path: imageDetails.path,
            size: imageDetails.size,
            mimetype: imageDetails.mimetype,
            analysis: imageDetails.analysis
          }
        }
      };
    }

    // For text messages, get recent chat history
    const recentChats = await Chat.find({
      userId: user._id,
      messageType: 'text', // Only get text messages
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    }).sort({ timestamp: -1 }).limit(15); // Get last 5 messages

    // Create system prompt
    const systemPrompt = createSystemPrompt(user);

    // Build messages array with system prompt and chat history
    // let detectDietPlanIntentPrompt = await getPromptBykey({ key : 'detect_meal_plan_intent', user, userMessage : message})
   
    // if(!detectDietPlanIntentPrompt) detectDietPlanIntentPrompt = `You are a strict intent detector. Only return "wantsDietPlan: true" if the user is **clearly asking** for a new or modified diet plan in their latest message. Do not rely on past messages to assume intent. 
    //             Always return:
    //             { "wantsDietPlan": true/false }`


    const messages = [{
      role: "system",
      content: systemPrompt + "\n\nImportant: Keep your response in a single message. Do not split the response into multiple messages. Use single asterisks (*) for bold text, not double asterisks (**)."
      // + profileUpdatePrompt
      // content: detectDietPlanIntentPrompt
      }
    ];

    // Add chat history in reverse chronological order
    if (recentChats.length-2 > 0) {
      recentChats.reverse().forEach(chat => {
        if (chat?.userMessage) {
          messages.push({ role: "user", content: chat?.userMessage || 'NA' });
        }
        if (chat.aiReply) {
          messages.push({ role: "assistant", content: chat?.aiReply || 'NA' });
        }
      });
    }

    // Add current message


    console.log('📤 Sending request to OpenAI');
    // console.log('   Model: gpt-4');
    // console.log('   Messages:', JSON.stringify(messages, null, 2));

    /*
 
    
    console.log(completion.choices[0].message.content, 'aiReply');
    
    // Add user's name to the response if it's a greeting or farewell
    let aiReply = completion.choices[0].message.content;
    const userName = user.name || 'there';
    */

    let finalMessage = message;
    // Chnage message format if replied on previous message
    if (isReplied?.id) {
      const whatsappMessageId = isReplied?.id;
      let replyMessage;
      try {
        replyMessage = await Chat.findOne({ whatsappMessageId })
        if (replyMessage?.messageType === "text" && replyMessage?.aiReply) {
          finalMessage = `In reply to: "${replyMessage.aiReply}"\n${message}`
        } else if (replyMessage?.messageType === "text" && replyMessage?.userMessage) {
          finalMessage = `In reply to: "${replyMessage.userMessage}"\n${message}`
        } else if (replyMessage?.messageType === "image") {
          finalMessage = `In reply to this image : "${replyMessage?.imageData?.path}"\n${message}`
        }

      } catch (err) {
        console.log("fail in fetch replied message", err?.message)
      }
    }

    messages.push({
      role: "user",
      content: finalMessage || 'NA'
    });

    let threadId = user?.threadId || ''

    // const userPrompt = threadId ? buildUserPromptMessageForExistingThread(finalMessage) : buildUserPromptMessage(user, finalMessage)
   
    // Prompts
    const friendlyWellnessChatPrompt =  await getPromptBykey({ key : "friendly_wellness_chat", user, userMessage : finalMessage })
    const detectProfileUpdateIntent = await getPromptBykey({ key : "detect_profile_update_intent", user, userMessage : finalMessage })
    // console.log("instructions", instructions)
    // if(!instructions){
    //   instructions = buildUserPromptMessage(user, finalMessage)
    // }

    if (!threadId) {
      threadId = await createThreadIdForUser()
      await saveUserThreadId(user?._id, threadId)
    }

    // Detect profile updates 
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: openAIProfilePrompt(user) },
          // { role: "system", content: detectProfileUpdateIntent },
          { role: "user", content: finalMessage }
        ],
        temperature: 0.7,
        max_tokens: 1500
      });

      // token usage   
      prompt_tokens += response?.usage?.prompt_tokens ?? 0
      completion_tokens += response?.usage?.completion_tokens ?? 0
      total_tokens += response?.usage?.total_tokens ?? 0

      const { updatedFields } = JSON.parse(response.choices[0].message.content)
      user = await updateProfile(user?._id, updatedFields)


    } catch (error) {
      console.log("Error in detecting profile info", error?.message)
    }

    // Detect meal plan
    const intent = await detectDietPlanIntent(user, finalMessage)
    console.log("diet plan", intent)

    prompt_tokens += intent?.tokenUsage?.prompt_tokens ?? 0
    completion_tokens += intent?.tokenUsage?.completion_tokens ?? 0
    total_tokens += intent?.tokenUsage?.total_tokens ?? 0

    if (intent.wantsDietPlan) {

      let { aiReply, tokenUsed } = await generateDietPlanContent(finalMessage, user?._id);

      prompt_tokens += tokenUsed?.prompt_tokens ?? 0
      completion_tokens += tokenUsed.completion_tokens ?? 0
      total_tokens += tokenUsed?.total_tokens ?? 0

      aiReply = aiReply?.replace(/【\d+:\d+†.*?】/gu, '')
      console.log("diet plan", intent.wantsDietPlan)
      const tokenUsage = { prompt_tokens, completion_tokens, total_tokens }

      if (!config?.needDietPlanPdf) {
        const result = {
          tokenUsage,
          aiReply: aiReply,
          chatEntry: {
            userMessage: message,
            aiReply: aiReply,
            timestamp: new Date(),
            messageType: 'text'
          }
        };
        return result;
      }
      if (aiReply && config?.needDietPlanPdf) {

        const { fileUrl, filename, mediaType } = await generatePDF(aiReply, user?._id)
        if (fileUrl) {
          const result = { isDoc: true, fileUrl, filename, mediaType, fileContent: aiReply, tokenUsage}
          return result
        }
      }
      // if (dietContent) {
      //   const { fileUrl, filename, mediaType } = await generatePDF(dietContent, user?._id)
      //   if (fileUrl) {
      //     const result = { isDoc: true, fileUrl, filename, mediaType, fileContent: dietContent }
      //     // await sendWhatsAppMedia(user?.phoneNumber, fileUrl, mediaType, filename )
      //     return result
      //     // const whatsAppmessage = await generateWhatsAppDietPlanMessage(user?._id, finalMessage, dietContent, pdfUrl)
      //     // if (whatsAppmessage) {
      //     //   aiReply = whatsAppmessage
      //     // }
      //   }
      // }
    }

    // const userPrompt = buildUserPromptMessage(user, finalMessage)
    await openai.beta.threads.messages.create(threadId, {
      role: 'user',
      content: finalMessage
    });
    // let assistantProfilePrompt = assistantProfile.replaceAll('{assistantName}', config.assistantName);

    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: config.AI_ASSISTANT_ID,
      // instructions: assistantProfilePrompt + systemPrompt + profileUpdatePrompt + assistentGuidelines + menusPrompt + friendlyPrompt + "\n\nImportant: Keep your response in a single message. Do not split the response into multiple messages. Use single asterisks (*) for bold text, not double asterisks (**)."
      // instructions: userPrompt + "Important: Keep your response in a single message. Do not split the response into multiple messages. Use single asterisks (*) for bold text, not double asterisks (**).",
      instructions : friendlyWellnessChatPrompt,
      tools: [{ type: "file_search" }]
    });

    const userName = user.name || 'there';

    // Wait for run to complete
    // let runStatus;
    // do {
    //   await new Promise(resolve => setTimeout(resolve, 1500));
    //   runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    //   console.log("runStatus", runStatus?.status)
    // } while (runStatus.status !== 'completed');

    // console.log("systemPrompt", systemPrompt)
    const runStatus = await waitForRunCompletion(threadId, run.id);
    if (runStatus?.status === 'completed') {
      const responseMessages = await openai.beta.threads.messages.list(threadId);
      const lastMessage = responseMessages.data[0];

      // token save 
      const completedRun = await openai.beta.threads.runs.retrieve(threadId, run.id);

      prompt_tokens += completedRun?.usage?.prompt_tokens ?? 0
      completion_tokens += completedRun?.usage?.completion_tokens ?? 0
      total_tokens += completedRun?.usage?.total_tokens ?? 0
                  
      let aiReply = lastMessage.content[0].text.value;

      // aiReply = await handleAssistantReplyAndUpdateUser(aiReply, user?._id)

      // Check if it's a greeting or farewell message
      // if (message.toLowerCase().match(/^(hi|hello|hey|bye|goodbye|see you)/i)) {
      //   aiReply = aiReply.replace(/^(hi|hello|hey|bye|goodbye|see you)/i, (match) => `${match} ${userName}`);
      // }

      // Ensure the response is a single message by removing any message splitting indicators
      // aiReply = aiReply.replace(/\n\n/g, '\n'); // Replace double newlines with single newlines
      aiReply = aiReply.replace(/Message \d+:/g, ''); // Remove any "Message X:" prefixes
      aiReply = aiReply.replace(/---/g, ''); // Remove any message separators



      // Normalize message formatting
      aiReply = normalizeMessageFormatting(aiReply);
      aiReply = aiReply.replace(/【\d+:\d+†.*?】/gu, '').trim();
      // aiReply = aiReply.replace(/\s+/g, ' ').trim();

      const tokenUsage = { prompt_tokens, completion_tokens, total_tokens }
      const result = {
        aiReply: aiReply,
        tokenUsage,
        chatEntry: {
          userMessage: message,
          aiReply: aiReply,
          timestamp: new Date(),
          messageType: 'text'
        }
      };

      return result;
    }
  } catch (error) {
    console.error('❌ Error in processUserMessage:', error);
    let aiReply = getTranslation('errors.uncaughtError', user?.language)
    const tokenUsage = { prompt_tokens, completion_tokens, total_tokens }
    const result = {
      tokenUsage,
      aiReply: aiReply,
      chatEntry: {
        userMessage: message,
        aiReply: aiReply,
        timestamp: new Date(),
        messageType: 'text'
      }
    };
    return result;
  } finally {
    const index = userMessageQueue?.findIndex(message => message?.id?.toString() === id)
    if (index > -1) userMessageQueue[index].processing = "done"
    // userMessageQueue?.splice(index,1)
    // const hasMessage = userMessageQueue.find(message => message?.user?._id?.toString() === user?._id?.toString())
    // console.log("hasMessage", hasMessage?.messageText)
    // if(hasMessage){
    //   const { user, messageText, messageType, imageDetails, isReplied } = hasMessage;
    //   try{
    //     const result = await processUserMessage(user, messageText, messageType, imageDetails, isReplied);
    //     console.log("Process queued maeesage : ", messageText)
    //     // Send response to user
    //     const formattedPhoneNumber = user?.phoneNumber?.startsWith('+') ? user?.phoneNumber : `+${user?.phoneNumber}`;

    //     if (result?.isDoc) {
    //       const { fileUrl, filename, mediaType = "pdf", fileContent } = result;
    //       await sendWhatsAppMedia({ to: formattedPhoneNumber, mediaUrl: fileUrl, mediaType, filename, fileContent })
    //     }
    //     if (result?.aiReply) await sendWhatsAppMessage(formattedPhoneNumber, result.aiReply);
    //   }catch(error){
    //     console.log("Error in sending queued messages", error?.message)
    //   }
    // }
  }
};

// Process user message queue 
const processUserMessageQueue = async () => {
  if (!userMessageQueue.length) return;
  try {
    userMessageQueue = userMessageQueue.filter(message => message?.processing !== "done");
    const uniqueUserIds = [...new Set(userMessageQueue.map(msg => msg.user._id.toString()))];

    const promises = uniqueUserIds.map(async (userId) => {
      const userHasProcessing = userMessageQueue.find(
        msg => msg.user._id.toString() === userId && msg.processing === true
      );
      if (userHasProcessing) return;

      const nextMessage = userMessageQueue.find(
        msg => msg.user._id.toString() === userId && msg.processing === false
      );

      if (nextMessage) {
        try {
          nextMessage.processing = true;
          let imageDetails = nextMessage?.imageDetails;
          let messageText = nextMessage?.messageText;
          
          if(nextMessage.messageType === "image"){

            const message = nextMessage?.message;
            const imageId = message.image.id;
            const image = message.image

            imageDetails = await analyzeImage(imageId, image, message, nextMessage.user);
            messageText = imageDetails.success ? imageDetails.analysis : 'Failed to analyze image';
          }
          const result = await processUserMessage(
            nextMessage.user,
            messageText,
            nextMessage.messageType,
            imageDetails,
            nextMessage.isReplied,
            nextMessage.id
          );

          if(nextMessage.messageType !== "image"){
            const chatMessage = await Chat.findOneAndUpdate({ whatsappMessageId: nextMessage.id }, { tokenUsage : result?.tokenUsage}, { new : true});
            const cost = (config.inputTokenCost * result?.tokenUsage.prompt_tokens) + (config.outputTokenCost * result?.tokenUsage.completion_tokens) || 0
            try{
              await TokenUsage.create({ 
                userId : nextMessage.user?._id, 
                chatId : chatMessage._id, 
                promptTokens : result?.tokenUsage.prompt_tokens,
                completionTokens : result?.tokenUsage.completion_tokens,
                totalTokens : result?.tokenUsage.total_tokens,
                cost
              })
            }catch(error){
              console.log("error in save token: ", error)
            }
            
          }
          
          const userPhoneNumber = nextMessage?.user?.phoneNumber;
          const formattedPhoneNumber = userPhoneNumber?.startsWith('+') ? userPhoneNumber : `+${userPhoneNumber}`;

          if (result?.isDoc) {
            const { fileUrl, filename, mediaType = "pdf", fileContent } = result;
            await sendWhatsAppMedia({
              to: formattedPhoneNumber,
              mediaUrl: fileUrl,
              mediaType,
              filename,
              fileContent
            });
          }

          if (result?.aiReply) {
            await sendWhatsAppMessage(formattedPhoneNumber, result.aiReply);
          }
        } catch (err) {
          console.error(`Error processing user ${userId}:`, err);
        }
      }
    });

    await Promise.all(promises); // Parallel user processing
  } catch (error) {
    console.log("error in processing message queue", error?.message);
  }
};

let isProcessing = false;

setInterval(async () => {
  if (isProcessing) return;
  isProcessing = true;
  try {
    await processUserMessageQueue();
  } finally {
    isProcessing = false;
  }
}, 2000);


// Update the chat function to include email handling
exports.chat = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      console.error('❌ Upload error:', err);
      return res.status(500).send(err);
    }

    try {
      console.log('🔄 Starting chat process');
      // let user = await User.findById(req.headers['x-user-id']);
      const { phoneNumber } = req.body;
      let user = await User.findOne({ phoneNumber });

      if (!user) {
        return res.status(401).json({
          error: 'User not found or not registered. Please register first.',
          registerUrl: SUBSCRIPTION_URL,
          message: `You are not registered. Please register here: ${SUBSCRIPTION_URL}`
        });
      }
      console.log('👤 User found:', user._id);

      const message = req.body?.message?.toLowerCase();

      // Check for email-related commands
      const emailResponse = await handleEmailCommand(user, req.body.message);
      if (emailResponse) {
        return res.json({ reply: emailResponse });
      }

      // Check for profile information request
      if (message.includes('tell me about me') || message.includes('my profile') || message.includes('show my info')) {
        const profileInfo = formatUserProfile(user, user.language);
        return res.json({ reply: profileInfo });
      }

      // Check for profile update request
      let updateResponse = await handleProfileUpdateRequest(user, req.body.message);
      if (updateResponse) {
        return res.json({ reply: updateResponse });
      }

      // Check for timezone command
      const timezoneResponse = await handleTimezoneCommand(user, req.body.message);
      if (timezoneResponse) {
        return res.json({ reply: timezoneResponse });
      }

      // Check for language change request
      const newLanguage = detectLanguageChange(req.body.message);
      console.log("lang", newLanguage)
      let languageChangeResponse = '';

      if (newLanguage) {
        languageChangeResponse = await handleLanguageChange(user, newLanguage);
        user.language = newLanguage; // Update user object for current session
      }

      // Check for profile updates in the message
      const profileUpdates = await detectProfileUpdates(req.body.message, user._id);
      let updateResult = {};

      if (Object.keys(profileUpdates).length > 0) {
        updateResult = await updateUserProfile(user._id, profileUpdates);

        if (updateResult.success) {
          user = updateResult.user;
          updateResponse = createProfileUpdateResponse(profileUpdates, user);
        } else {
          updateResponse = `⚠️ I couldn't update your profile:\n${updateResult.errors.join('\n')}\nPlease verify the information and try again.`;
        }
      }

      // Process the message using the reusable function
      let messageContent = req.body.message;
      let hasImage = !!req.file;
      let imageDetails = null;

      if (hasImage) {
        const imagePath = path.join(__dirname, '..', 'uploads', req.file.filename);
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');
        imageDetails = {
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype,
          imagePrompt: createImagePrompt(req),
          base64Image: base64Image
        };
      }

      const { aiReply, chatEntry, isDoc, fileUrl, tokenUsage } = await processUserMessage(user, messageContent, hasImage, imageDetails);
      console.log("usedToken", tokenUsage)
      if (isDoc) {
        return res.json({ fileUrl })
      }
      // Combine responses in order: language change, profile update, AI reply
      const finalReply = [
        languageChangeResponse,
        updateResponse,
        aiReply
      ].filter(Boolean).join('\n\n');

      user = await User.findOne({ phoneNumber })
      res.json({
        reply: finalReply,
        context: {
          totalMessages: (await Chat.countDocuments({ userId: user._id })),
          hasImage: !!req.file,
          messageType: chatEntry.messageType,
          languageChanged: !!newLanguage,
          newLanguage: newLanguage,
          profileUpdated: Object.keys(profileUpdates).length > 0,
          updateSuccess: updateResult?.success,
          updateErrors: updateResult?.errors,
          userProfile: {
            age: user.age,
            gender: user.gender,
            height: user.height_cm,
            weight: user.weight_kg,
            language: user.language,
            dietaryPreferences: user.dietaryPreferences,
            healthGoals: user.healthGoals,
            allergies: user.allergies,
            mainGoal: user?.mainGoal,
            weightLossGoal: user?.weightLossGoal,
            weightLossTimeframe: user?.weightLossTimeframe,
            thread: user?.threadId
          }
        }
      });
    } catch (error) {
      console.error('❌ Error in chat:', error);
      res.status(500).json({ error: 'Error processing chat' });
    }
  });
};

exports.history = async (req, res) => {
  try {
    console.log('📜 Fetching chat history');
    const { includeImages } = req.query;

    // Build query
    const query = { userId: req.headers['x-user-id'] };
    if (!includeImages) {
      query.messageType = 'text';
    }

    const history = await Chat.find(query).sort({ createdAt: -1 });
    console.log('✅ Found', history.length, 'messages');

    // Format response
    const formattedHistory = history.map(chat => ({
      id: chat._id,
      userMessage: chat.userMessage,
      aiReply: chat.aiReply,
      timestamp: chat.timestamp,
      messageType: chat.messageType,
      status: chat.status,
      statusTimestamp: chat.statusTimestamp,
      // Only include image data if it exists and includeImages is true
      ...(chat.imageData && includeImages && {
        imageData: {
          filename: chat.imageData.filename,
          path: chat.imageData.path,
          size: chat.imageData.size,
          mimetype: chat.imageData.mimetype,
          analysis: chat.imageData.analysis
        }
      })
    }));

    res.json({ history: formattedHistory });
  } catch (error) {
    console.error('❌ Error fetching history:', error);
    res.status(500).json({ error: 'Error fetching chat history' });
  }
};

// New controller function for WhatsApp webhook verification
exports.whatsappVerify = (req, res) => {
  console.log('📞 [WhatsApp GET /whatsapp] Received verification request');
  console.log('   Headers:', req.headers);
  console.log('   Query Parameters:', req.query);

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log(`   Expected Verify Token (from .env): ${verifyToken}`);
  console.log(`   Received Mode: ${mode}`);
  console.log(`   Received Token: ${token}`);
  console.log(`   Received Challenge: ${challenge}`);

  if (mode && token) {
    if (mode === 'subscribe' && token === verifyToken) {
      console.log('✅ [WhatsApp GET /whatsapp] Webhook verified successfully. Sending challenge back.');
      res.status(200).send(challenge);
    } else {
      console.error('❌ [WhatsApp GET /whatsapp] Webhook verification failed: Token mismatch or mode incorrect.');
      console.error(`   Mode: ${mode}, Expected: subscribe`);
      console.error(`   Token: ${token}, Expected: ${verifyToken}`);
      res.sendStatus(403); // Forbidden
    }
  } else {
    console.error('❌ [WhatsApp GET /whatsapp] Webhook verification failed: Missing required parameters.');
    res.sendStatus(400); // Bad Request
  }
};

// Add this with other constants at the top
const SUBSCRIPTION_URL = process.env.SUBSCRIPTION_URL || 'https://members.adiblonder.com/product/workouts/';

// Update the WhatsApp webhook handler
exports.whatsappWebhook = async (req, res) => {
  // console.log('📥 [WhatsApp POST /whatsapp] Received webhook:', JSON.stringify(req.body, null, 2));

  const data = req.body;
  console.log(" \n\n\n------------- web hook triggred  ------- \n\n\n")
  try {
    if (data.object === 'whatsapp_business_account' && data.entry && data.entry[0].changes) {
      for (const change of data.entry[0].changes) {
        if (change.field === 'messages') {
          const value = change.value;

          // Handle message status updates
          if (value.statuses && Array.isArray(value.statuses)) {
            for (const status of value.statuses) {
              console.log(`📱 Message status update: ${status.status} for message ${status.id}`);
              try {
                await Chat.findOneAndUpdate(
                  { 'messageId': status.id },
                  {
                    $set: {
                      'status': status.status,
                      'statusTimestamp': new Date(parseInt(status.timestamp) * 1000)
                    }
                  }
                );
              } catch (error) {
                console.error('❌ Error updating message status:', error);
              }
            }
            res.sendStatus(200);
            return;
          }

          // Handle incoming messages
          if (value.messages && Array.isArray(value.messages)) {
            for (const message of value.messages) {
              const userPhoneNumber = message.from;
              // Format phone number to ensure it has '+' prefix
              const formattedPhoneNumber = userPhoneNumber.startsWith('+') ? userPhoneNumber : `+${userPhoneNumber}`;
              let user = await User.findOne({ phoneNumber: formattedPhoneNumber });
              console.log('whatsapp message', message);
              const language = user?.language || 'en';

              const existingChat = await Chat.findOne({ whatsappMessageId: message?.id });
              if (existingChat) {
                console.log("Duplicate webhook received, ignoring...");
                return res.status(200).send('OK');
              }

              if (!user) {
                // Detect language from WhatsApp message if available, else default to 'en'
                let language = 'en';
                if (message && message.language && typeof message.language.code === 'string') {
                  language = message.language.code.split('-')[0]; // e.g., 'en', 'es', etc.
                }
                const registrationMsg = getTranslation('registration.required', language, { url: SUBSCRIPTION_URL });
                await sendWhatsAppMessage(formattedPhoneNumber, registrationMsg);
                res.sendStatus(200);
                return;
              }

              // If user is not registered, continue registration process
              if (!user.isRegistered) {
                const registrationResponse = await handleRegistration(user, message.text?.body || '');
                await sendWhatsAppMessage(formattedPhoneNumber, registrationResponse);

                // If registration is complete, update user status
                if (user.registrationStep === 'complete') {
                  user.isRegistered = true;
                  await user.save();
                }

                res.sendStatus(200);
                return;
              }

              // Update last activity timestamp for existing users
              try {
                // user.lastActivity = new Date();
                let lastActivity = new Date();
                user = await User.findByIdAndUpdate(user?._id, { lastActivity }, { new: true })
                // await user.save();
              } catch (err) {
                console.log("Error in saving User last activity : ", err?.message)
              }


              // Check message limit and subscription status
              const limitCheck = await checkMessageLimit(user);
              if (!limitCheck.canSend) {
                await sendWhatsAppMessage(formattedPhoneNumber, limitCheck.message);
                res.sendStatus(200);
                return;
              }

              // Handle different message types
              let messageText = '';
              let messageType = 'text';
              let imageDetails = null;

              let isReplied = message?.context || false

              const whatsappMessageId = isReplied?.id;
              let replied;
              try {
                const replyMessage = await Chat.findOne({ whatsappMessageId })
                replied = replyMessage?._id
              } catch (error) {
                console.log("Error in get replied message", error?.message)
              }

              if(user?.ai_response_enabled === false) {
                user = await checkAndUpdateAiResponse(user)
              }
            
              // sending holding message
              if (message.type === 'text') {
                messageText = message.text.body;
              } else if (message.type === 'image') {

                if (userMessageQueue.find(message => message?.user?._id?.toString() === user?._id?.toString())) {
                  userMessageQueue.push({ id: message?.id, user, message, messageType : 'image', isReplied, processing: false })
                  res.status(200).send('OK');
                  return;
                }

                console.log('📸 Processing image message');
                const imageId = message.image.id;
                const image = message.image
                
                imageDetails = await analyzeImage(imageId, image, message, user);
                messageText = imageDetails.success ? imageDetails.analysis : 'Failed to analyze image';
                messageType = 'image';
              } else {
                messageText = `[${message.type} Message]`;
                messageType = message.type === 'system' ? 'system' : 'media';
              }

              if (!messageText) {
                console.log('⚠️ No message text found, using default message');
                messageText = '[Message received]';
                messageType = 'text';
              }

              console.log('📝 User message:', messageText);
              // save chat
            
              if(messageType !== "image"){
                const chatEntry = new Chat({
                  role : 'user',
                  userId: user._id,
                  whatsappMessageId: message?.id,
                  userMessage: messageType === "image" ? imageDetails?.path : messageText,
                  timestamp: new Date(),
                  messageType: messageType,
                  replied
                });
                await chatEntry.save();
              }
              

              // Check ai response is enabled 
              if(user?.ai_response_enabled === false) return res.status(200).send('OK');
                 

              if (userMessageQueue.find(message => message?.user?._id?.toString() === user?._id?.toString())) {
                userMessageQueue.push({ id: message?.id, user, messageText, messageType, imageDetails, isReplied, processing: false })
                res.status(200).send('OK');
                return;
              }
              if(messageType !== "image") await setTimeout(() => sendHoldingMessage(user, formattedPhoneNumber), 2000)
              
              userMessageQueue.push({ id: message?.id, user, messageText, messageType, imageDetails, isReplied, processing: true })

              // Process the message
              const result = await processUserMessage(user, messageText, messageType === 'image', imageDetails, isReplied, message?.id);
              console.log("usedToken", result.tokenUsage)
              const tokenUsage = result.tokenUsage;
              if(messageType !== "image"){
                const chatMessage = await Chat.findOneAndUpdate({ whatsappMessageId: message?.id }, { tokenUsage }, { new : true});
                

                const cost = (config.inputTokenCost * tokenUsage.prompt_tokens) + (config.outputTokenCost * tokenUsage.completion_tokens) || 0
                  
                try{
                  await TokenUsage.create({ 
                    userId : user?._id, 
                    chatId : chatMessage._id,
                    promptTokens : tokenUsage.prompt_tokens,
                    completionTokens : tokenUsage.completion_tokens,
                    totalTokens : tokenUsage.total_tokens,
                    cost,
                  })
                }catch(error){
                  console.log("error save token", error)
                }
              }

              // Send response to user
              if (result?.isDoc) {
                const { fileUrl, filename, mediaType = "pdf", fileContent } = result;
                await sendWhatsAppMedia({ to: formattedPhoneNumber, mediaUrl: fileUrl, mediaType, filename, fileContent })
              }
              if (result?.aiReply) await sendWhatsAppMessage(formattedPhoneNumber, result.aiReply);

              // Save chat entry only if we have a valid result
              // if (result && result.aiReply) {
              //   try {
              //     const chatEntry = new Chat({
              //       userId: user._id,
              //       userMessage: messageText,
              //       aiReply: result.aiReply,
              //       timestamp: new Date(),
              //       messageType: messageType
              //     });
              //     await chatEntry.save();
              //     console.log('✅ Chat entry saved successfully');
              //   } catch (error) {
              //     console.error('❌ Error saving chat entry:', error);
              //   }
              // }

              res.status(200).send('OK');
              return;
            }
          }
        }
      }
    }
    // res.sendStatus(200);
    res.status(200).send('OK');
  } catch (error) {
    res.status(200).send('OK');
    console.error('❌ Error in webhook:', error);
    // res.status(500).send('Internal Server Error');
  }
};

// Add email verification endpoint
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const verified = await handleEmailVerification(token);

    if (verified) {
      res.json({ message: 'Email verified successfully' });
    } else {
      res.status(400).json({ error: 'Invalid or expired verification token' });
    }
  } catch (error) {
    console.error('❌ Error verifying email:', error);
    res.status(500).json({ error: 'Error verifying email' });
  }
};

// Update the Chat model schema to include messageType
const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userMessage: { type: String, required: true },
  aiReply: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  messageType: { type: String, enum: ['text', 'image', 'media'], default: 'text' },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  statusTimestamp: { type: Date }
});


exports.createSystemPrompt = createSystemPrompt
exports.createThreadIdForUser = createThreadIdForUser
// exports.waitForRunCompletion = waitForRunCompletion