const User = require('../models/User');
const { detectTimezoneFromPhone, getTimezoneInfo } = require('../utils/timezone');
const { getTranslation } = require('../utils/translations');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

// ------------------ REGISTER USER ------------------
exports.registerUser = async (req, res) => {
  try {
    const {
      phoneNumber,
      name,
      email,
      password,
      birthday,
      age,
      gender,
      height_cm,
      weight_kg,
      dietaryPreferences,
      healthGoals,
      allergies,
      activityLevel,
      weeklyWorkoutFrequency,
      restaurantMealsPerWeek,
      cookingFor,
      workoutLocation,
      healthConditions,
      dailyCalorieGoal,
      mealPreferences,
      language = 'en',
      timezone,
      mainGoal,
      weightLossGoal,
      weightLossTimeframe,
      mealsPerDay,
      freeQuestion,
      country,
      plan,
      ai_response_enabled
    } = req.body;

    // Required field checks
    if (!phoneNumber || !name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.missingRequiredFields', language)
      });
    }

    // Email regex validation (also validated by schema)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidEmail', language)
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ phoneNumber }, { email }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.userAlreadyExists', language)
      });
    }

    // Password validation (schema also enforces)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;
    if (!passwordRegex.test(password) || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidPassword', language)
      });
    }

    // Validate enums
    const genderEnum = ['male', 'female', 'other', ''];
    if (gender && !genderEnum.includes(gender.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidGender', language)
      });
    }

    const dietaryEnum = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'none'];
    if (dietaryPreferences && !dietaryPreferences.every(p => dietaryEnum.includes(p.toLowerCase()))) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidDietaryPreferences', language)
      });
    }

    const healthGoalEnum = [
      'weight-loss', 'muscle-gain', 'maintenance', 'general-health',
      'sports-performance', 'medical-condition'
    ];
    if (healthGoals && !healthGoals.every(h => healthGoalEnum.includes(h))) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidHealthGoals', language)
      });
    }

    // Detect timezone if not provided
    const detectedTimezone = timezone || detectTimezoneFromPhone(phoneNumber);
    const timezoneInfo = getTimezoneInfo(detectedTimezone);

    // Create new user
    const user = new User({
      phoneNumber,
      name,
      email,
      password,
      birthday,
      age,
      gender: gender?.toLowerCase() || '',
      height_cm,
      weight_kg,
      dietaryPreferences,
      workoutLocation,
      healthGoals,
      allergies,
      dietsTried,
      activityLevel,
      weeklyWorkoutFrequency,
      restaurantMealsPerWeek,
      cookingFor,
      healthConditions,
      dailyCalorieGoal,
      mealPreferences,
      language,
      timezone: timezoneInfo,
      mainGoal,
      weightLossGoal,
      weightLossTimeframe,
      mealsPerDay,
      freeQuestion,
      country,
      plan,
      ai_response_enabled,
      isSubscribed: true,
      subscription: {
        status: 'active',
        plan: plan || 'basic',
        startDate: new Date()
      },
      reminderPreferences: {
        morning: { enabled: true, time: '07:00' },
        evening: { enabled: true, time: '20:00' },
        weekly: { enabled: true, day: 'Sunday', time: '10:00' }
      },
      preferences: {
        notifications: true,
        personalization: true,
        dataSharing: false
      },
      metrics: {
        totalMessages: 0,
        lastMessageDate: null,
        averageResponseTime: 0
      }
    });

    await user.save();

    // Send welcome message
    try {
      const welcomeMessage = getTranslation('registration.welcomeMessage', user.language, {
        projectName: process.env.PROJECT_NAME,
        name: user.name
      });
      await sendWhatsAppMessage(user.phoneNumber, welcomeMessage);
    } catch (err) {
      console.error('❌ WhatsApp send failed:', err);
    }

    return res.status(201).json({
      success: true,
      message: getTranslation('success.userRegistered', language),
      data: { userId: user._id, phoneNumber: user.phoneNumber, name: user.name }
    });

  } catch (error) {
    console.error('❌ registerUser error:', error);
    return res.status(500).json({
      success: false,
      message: getTranslation('errors.serverError', req.body.language || 'en')
    });
  }
};

// ------------------ GET USER PROFILE ------------------
exports.getUserProfile = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const language = req.query.language || 'en';

    const user = await User.findOne({ phoneNumber }).lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: getTranslation('errors.userNotFound', language)
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('❌ getUserProfile error:', error);
    return res.status(500).json({
      success: false,
      message: getTranslation('errors.serverError', language)
    });
  }
};

// ------------------ UPDATE USER PROFILE ------------------
exports.updateUserProfile = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const language = req.query.language || 'en';
    const updates = req.body;

    const user = await User.findOne({ phoneNumber });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: getTranslation('errors.userNotFound', language)
      });
    }

    // Enforce schema enums & ranges in updates
    if (updates.gender && !['male', 'female', 'other', ''].includes(updates.gender.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidGender', language)
      });
    }

    const dietaryEnum = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'none'];
    if (updates.dietaryPreferences && !updates.dietaryPreferences.every(p => dietaryEnum.includes(p.toLowerCase()))) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidDietaryPreferences', language)
      });
    }

    const healthGoalEnum = [
      'weight-loss', 'muscle-gain', 'maintenance', 'general-health',
      'sports-performance', 'medical-condition'
    ];
    if (updates.healthGoals && !updates.healthGoals.every(h => healthGoalEnum.includes(h))) {
      return res.status(400).json({
        success: false,
        message: getTranslation('errors.invalidHealthGoals', language)
      });
    }

    // Merge updates into user document (deep merge for nested objects)
    Object.keys(updates).forEach(key => {
      if (typeof updates[key] === 'object' && !Array.isArray(updates[key]) && user[key]) {
        user[key] = { ...user[key]._doc, ...updates[key] };
      } else {
        user[key] = updates[key];
      }
    });

    user.lastActivity = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: getTranslation('success.profileUpdated', language),
      data: { userId: user._id, phoneNumber: user.phoneNumber, name: user.name }
    });

  } catch (error) {
    console.error('❌ updateUserProfile error:', error);
    return res.status(500).json({
      success: false,
      message: getTranslation('errors.serverError', language)
    });
  }
};

// ------------------ SAVE THREAD ID ------------------
exports.saveUserThreadId = async (userId, threadId) => {
  try {
    const updated = await User.findByIdAndUpdate(userId, { threadId }, { new: true });
    return !!updated;
  } catch (error) {
    return false;
  }
};
