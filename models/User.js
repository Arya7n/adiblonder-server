const mongoose = require("mongoose");
const { strictValidationPlugin } = require("../plugins/strictValidationPlugin");
const reminderPreferencesSchema = require("./ReminderPreferencesSchema");

const timezoneSchema = new mongoose.Schema(
  {
    name: { type: String, default: "UTC" },
    offset: { type: Number, default: 0 },
    dstOffset: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String },
    phoneNumber: { type: String },
    profilePicture: { type: String },
    //added birthday field
    birthday: { type: String},
    email: {
      type: String,
      unique: true,
      required: true,
      sparse: true,
      validate: {
        validator: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: (props) => `${props.value} is not a valid email address!`,
      },
    },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String },
    emailVerificationExpires: { type: Date },
    password: {
      type: String,
      // required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      validate: {
        validator: function (value) {
          // Require at least 1 uppercase, 1 lowercase, 1 number, 1 special character
          return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(
            value
          );
        },
        message:
          "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      },
    },

    age: { type: Number, required: false },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: "",
    },
    height_cm: { type: Number, required: false },
    heightUnit: {
      type: String,
      enum: ["cm", "inch"],
      default: "cm",
    },
    weight_kg: { type: Number, required: false },
    weightUnit: {
      type: String,
      enum: ["kg", "lbs"],
      default: "kg",
    },
    targetWeight: { type: Number, required: false },
    targetWeightUnit: {
      type: String,
      enum: ["kg", "lbs"],
      default: "kg",
    },
    language: { type: String, default: "en" },
    dietaryPreferences: [
      {
        type: String,
      },
    ],
    healthGoals: [
      {
        type: String,
        enum: [
          "weight-loss",
          "muscle-gain",
          "maintenance",
          "general-health",
          "sports-performance",
          "medical-condition",
        ],
      },
    ],
    //added activity level
    activityLevel: {
      type: String,
      enum: ["sedentary", "moderate", "active", "super_active"],
      default: "sedentary",
      required: false,
    },
    //added workout frequency
    weeklyWorkoutFrequency: {
      type: String,
      enum: ["0", "1_2", "3_4", "5_6", "7_or_more"],
      default: "0",
      required: false,
    },
    //added workout location
    workoutLocation: {
      type: String,
      enum: ["home", "gym", "studio", "donot_workout"],
      default: "home",
    },
    //added restaurant meals per week
    restaurantMealsPerWeek: {
      type: Number,
      min: 0,
      default: 0,
      required: false,
    },

    //added cooking for
    cookingFor: {
      type: String,
      enum: ["just_me", "family", "partner"],
      default: "just_me",
      required: false,
    },
    //added health conditions
    healthConditions: {
      type: String,
      enum: ["breastfeeding", "pregnant", "none"],
      default: "none",
      required: false,
    },
    dailyCalorieGoal: { type: Number },
    mealPreferences: [String],

    tastePrefrence: {
      breakfast: { type: String },
      lunch: { type: String },
      dinner: { type: String },
      snacks: { type: String },
    },

    dietsTried: { type: [String], default: [] },

    allergies: [String],
    lastActive: { type: Date, default: Date.now },
    reminderPreferences: {
      type: reminderPreferencesSchema,
      default: () => ({}), // triggers default in subfield
    },
    timezone: timezoneSchema,
    lastReminderSent: {
      type: {
        morning: { type: Date },
        midday: { type: Date },
        evening: { type: Date },
        weekly: { type: Date },
      },
      default: () => ({}),
    },

    registrationDate: { type: Date, default: Date.now },
    lastActivity: {
      type: Date,
      default: Date.now,
      set: function (val) {
        // Handle empty object or invalid date
        if (!val || val === "{}" || isNaN(new Date(val).getTime())) {
          return new Date();
        }
        return new Date(val);
      },
    },
    engagementFrequency: {
      type: String,
      enum: ["daily", "weekly", "monthly", "as needed"],
      default: "daily",
    },

    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
    preferences: {
      notifications: { type: Boolean, default: true },
      personalization: { type: Boolean, default: true },
      dataSharing: { type: Boolean, default: false },
    },
    metrics: {
      totalMessages: { type: Number, default: 0 },
      lastMessageDate: { type: Date },
      averageResponseTime: { type: Number, default: 0 },
    },
    isSubscribed: { type: Boolean, default: false },
    subscription: {
      status: {
        type: String,
        enum: ["active", "inactive", "cancelled", "expired"],
        default: "inactive",
      },
      startDate: { type: Date },
      endDate: { type: Date },
      plan: {
        type: String,
        enum: ["basic", "premium", "enterprise"],
        default: "basic",
      },
      paymentMethod: { type: String },
      lastPaymentDate: { type: Date },
      nextBillingDate: { type: Date },
    },

    // Registration state
    registrationStep: {
      type: String,
      enum: [
        "welcome",
        "main_goal",
        "weight_loss_amount",
        "weight_loss_timeframe",
        "meals_per_day",
        "free_question",
        "name",
        "age",
        "gender",
        "height",
        "current_weight",
        "target_weight",
        "dietary_preferences",
        "engagement_frequency",
        "personalization",
        "complete",
      ],
      default: "welcome",
    },
    isRegistered: {
      type: Boolean,
      default: true,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    awaitingButtonReply: {
      type: Boolean,
      default: false,
    },
    // Weight loss specific fields
    mainGoal: {
      type: String,
      enum: [null, "lose_weight", "eat_healthier", "boost_energy", "other"],
      default: null,
      required: false,
    },
    weightLossGoal: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
      required: false,
    },
    weightLossTimeframe: {
      type: String,
      enum: [null, "1_month", "3_months", "6_months", "more_than_6_months"],
      default: null,
      required: false,
    },
    mealsPerDay: {
      type: String,
      enum: [null, "2", "3", "4_or_more"],
      default: null,
      required: false,
    },
    freeQuestion: {
      type: String,
      default: "",
    },
    country: {
      type: String,
    },
    plan: {
      type: String,
      enum: ["paid", "free"],
      default: "free",
    },
    ai_response_enabled: {
      type: Boolean,
      default: true,
    },
    threadId: {
      type: String,
      default: null,
    },
    tokenUsage: {
      type: Number,
    },
  },
  { timestamps: true, strict: true }
);

// userSchema.plugin(strictValidationPlugin);

module.exports = mongoose.model("User", userSchema);
