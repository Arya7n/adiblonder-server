// English language translations for LWCOACH

const config = require('../config/app');

const translations = {
  subscribe: {
    message: "Subscribe to our channel to continue chatting!",
    url: config.subscriptionUrl
  },
  // Project information
  project: {
    name: config.projectName,
    shortName: config.projectShortName,
    description: config.projectDescription
  },

  // Registration steps
  registration: {
    required: `⚠️ You need to register first before using our service. Please complete the registration process through our portal. ${config.subscriptionUrl}`,
    welcomeMessage: `Welcome to {projectName}! 🎉

Thank you for subscribing! Here's your account information:

Name: {name}
Language: {language}
Timezone: {timezone}

We're excited to have you on board! If you have any questions or need assistance, please don't hesitate to reach out.

Best regards,
The {projectName} Team`,
    buildProfile: `Hi {name}! 👋

*Let's build your health profile!* 💪

I'll help you create a personalized wellness journey designed specifically for you. This will help me provide more accurate and effective advice and support.

I'm here to help you achieve your health and wellness goals! Feel free to ask anything about nutrition, exercise, or general wellness advice. 😊

Let's start your journey to a healthier lifestyle! 💪`,

    introMessage: `👋 Hey there! Welcome to the {projectName} 🎉 \n\nI'm your new ally for eating with pleasure, clarity, and lots of common sense! 😄`,

    userWelcome: `You're in the right place.  \n\nLet me walk you through the method and show you how I can help. Ready? 💪✨`,

    menuMessage : "🧭 *MAIN MENU – What would you like to start with?*\n\n1️⃣ The Method Explained\n2️⃣ At the Restaurant\n3️⃣ At Home\n4️⃣ Motivation",

    name: "What's your first name?",
    age: "How old are you?",
    ageError: "Please enter a valid age between 13 and 120.",
    gender: {
      male: "Male",
      female: "Female",
      other: "Other"
    },
    gender_prompt: "What is your gender? Please choose from: Male, Female, Other",
    height: `What's your height in centimeters?
(For example: 170 cm)

💡 Tip: You can convert your height from feet/inches to cm by:
• Feet to cm: multiply by 30.48
• Inches to cm: multiply by 2.54`,
    heightError: "Please enter a valid height between 100 and 250 cm.",
    currentWeight: "What's your current weight in kg?",
    weightError: "Please enter a valid weight between 30 and 300 kg.",
    targetWeight: `What's your target weight or how much would you like to lose?
(Example: "Lose 5kg" or "Reach 70kg")`,
    dietaryPreferences: `Do you follow any specific diet or have preferences I should know about?
(Examples: vegetarian, vegan, halal, fasting, food allergies…)`,
    dietary: {
      vegetarian: "Vegetarian",
      vegan: "Vegan",
      gluten_free: "Gluten-free",
      dairy_free: "Dairy-free",
      none: "None",
      other: "Other"
    },
    engagementFrequency: `How often do you want me to message you?
• Daily?
• 3x a week?
• Only when needed?`,
    engagement: {
      daily: "Daily",
      weekly: "Weekly",
      monthly: "Monthly",
      as_needed: "As needed"
    },
    personalization: `I can help you with:
• 🥗 Personalized meal suggestions
• 📊 Weight tracking
• 💬 Nutrition tips & habits
• 🧘 Motivation & self-care

What would you like to start with?`,
    personalization_prompt: "Would you like personalized meal suggestions?",
    complete: `🎉 Welcome to LWcoach! Your personalized nutrition journey begins now.

I'll be here to support you with:
• Daily meal suggestions
• Progress tracking
• Nutrition tips
• Motivation & support

Let's start with your first meal plan! How many meals do you usually eat per day? (2, 3, 4…)`,
    welcome: "👋 Welcome to {projectName}! To start, what is your main goal?\n• Lose weight\n• Eat healthier\n• Boost energy\n• Other",
    main_goal: {
      lose_weight: "lose weight",
      eat_healthier: "eat healthier",
      boost_energy: "boost energy",
      other: "other"
    },
    weight_loss_amount: "How many kilograms would you like to lose?",
    weight_loss_amount_error: "Please enter a valid number of kilograms (e.g., 5).",
    weight_loss_timeframe: "In what timeframe do you want to reach this goal?\n• 1 month\n• 3 months\n• 6 months\n• More than 6 months",
    weight_loss_advice: "Perfect, losing {amount} kg in {timeframe} is a realistic goal. I'll help you with daily tailored tips and easy tracking.",
    meals_per_day: "How many meals do you usually have per day?\n• 2\n• 3\n• 4 or more",
    meals_advice: {
      two: "I recommend adding a healthy snack to keep your energy steady.",
      three: "Great! Try to balance your meals with proteins, veggies, and complex carbs.",
      four_or_more: "Awesome, the key is quality and regularity!"
    },
    free_question: "Do you have a specific question about nutrition or exercise?",
    session_end: "Thanks for sharing! I'll send you personalized tips daily. Remember, consistency is key!",
    main_goal_prompt: "What is your main goal?",
    weight_loss_timeframe_1_month: "1 month",
    weight_loss_timeframe_3_months: "3 months",
    weight_loss_timeframe_6_months: "6 months",
    weight_loss_timeframe_more_than_6_months: "More than 6 months",
    weight_loss_timeframe_prompt: "Please enter your desired timeframe (e.g., 1 month, 3 months, 6 months, More than 6 months):",
    yes: "Yes",
    no: "No",
    gender_keywords: {
      male: [
        "male", "man", "boy", "guy", "masculine",
        /\b(i am|i'm|my gender is|gender:)\s*(male|man|boy|guy|masculine)\b/i
      ],
      female: [
        "female", "woman", "girl", "lady", "feminine",
        /\b(i am|i'm|my gender is|gender:)\s*(female|woman|girl|lady|feminine)\b/i
      ],
      other: [
        "other", "non-binary", "nonbinary", "trans", "transgender", "prefer not to say", "none",
        /\b(i am|i'm|my gender is|gender:)\s*(other|non-binary|nonbinary|trans|transgender|prefer not to say|none)\b/i
      ]
    },
    currentWeightIntro: "Thanks! And what's your current weight? (in kg)",
    targetWeightIntro: "And do you have a target weight in mind? (in kg)",
    targetWeightError: "No problem! If you have a target weight in mind, let me know. Otherwise, we can work with your current weight.",
    dietaryPreferencesIntro: "Thanks for sharing! Do you have any dietary preferences or restrictions? (e.g., vegetarian, vegan, none)",
    completeMessage: "Thanks! That's really helpful. You're all set – I'll use this info to personalize your experience. If you ever want to update anything, just let me know!",
    didntCatch: "Sorry, I didn't quite catch that. Could you tell me a bit more?",
    mainGoalIntro: "Hey! I'm {assistantName}, your wellness coach. What's your main health goal these days? For example, are you hoping to lose weight, eat healthier, or maybe just feel more energetic?",
    mainGoalFollowup: "That's a great goal! Could you tell me a bit more? For example, are you hoping to lose weight, eat healthier, or maybe just feel more energetic?",
    weightLossAmountTimeframe: "Awesome! If you don't mind me asking, how much weight would you like to lose, and do you have a timeframe in mind?",
    weightLossSummaryWithTime: "Great, so you'd like to lose {weight} kg in {timeframe}. Can I ask your age, just so I can give you the best advice?",
    weightLossSummaryNoTime: "Great, so you'd like to lose {weight} kg. Do you have a timeframe in mind for this goal?",
    weightLossAmountPrompt: "Just to check, how many kilos would you like to lose? (You can just type a number, like 5)",
    agePrompt: "Just to make sure, how old are you? (You can just type a number, like 30)",
    genderIntro: "Thanks! And what's your gender? (You can just say male, female, or however you identify)",
    heightIntro: "Got it! And how tall are you? (in cm)"
  },

  // Follow-up messages
  followUps: {
    morning: [
      "Good morning, {name}! New day = new energy 🌞\nDid you sleep well? Ready to stay on track today?",
      "Rise and shine, {name}! 🌅\nHow are you feeling today? Ready to make healthy choices?",
      "Morning {name}! 🌞\nLet's start the day with positive energy. How did you sleep?"
    ],
    evening: [
      "Hey {name}! 🌙\nHow was your day? Did you stick to your nutrition goals?",
      "Evening check-in, {name}! 🌛\nHow are you feeling about your progress today?",
      "Hi {name}! 🌠\nLet's reflect on your day. How did your healthy choices go?"
    ],
    weekly: [
      "Hey {name}! 📊\nTime for your weekly check-in. Want to review your progress?",
      "Weekly reflection time, {name}! 📈\nHow do you feel about your progress this week?",
      "Hi {name}! 📋\nLet's look at your week. Would you like to review your achievements?"
    ]
  },

  // Emotional support messages
  emotionalSupport: {
    struggling: [
      "I understand this journey can be challenging. Remember, every small step counts! 💪\nWould you like some quick tips for managing cravings?",
      "It's okay to have tough days. You're not alone in this! 🤗\nLet's focus on one small win you can achieve today.",
      "I hear you, and I'm here to support you. 🌟\nWould you like to talk about what's making this difficult?"
    ],
    notLosing: [
      "Let's review some common factors that might be affecting your progress:\n• Water intake\n• Sleep quality\n• Stress levels\n• Meal timing\nWhich would you like to discuss?",
      "Progress isn't always linear, and that's normal! 📊\nWould you like to review your recent habits?",
      "Let's check your routine. Sometimes small adjustments can make a big difference! 🔍\nWhat's been your biggest challenge lately?"
    ],
    wantingToQuit: [
      "I understand you're feeling discouraged. Remember why you started this journey! 🌟\nWould you like to take a short break and come back when you're ready?",
      "Your health journey is unique to you. 💫\nLet's talk about what's making you want to quit and find a solution together.",
      "It's okay to feel this way. 🌈\nWould you like to set smaller, more achievable goals for now?"
    ]
  },

  // Acknowledgment messages
  acknowledgments: [
    "👋 Got your message! Let me think about that...",
    "📝 Processing your request...",
    "🤔 Analyzing your question...",
    "💭 Working on a response...",
    "🔍 Researching the best answer...",
    "✨ Crafting a personalized response..."
  ],

  // Error messages
  errors: {
    messageLimit: "You've reached your daily message limit of 10 messages. Subscribe to continue chatting! Click here to subscribe: ",
    subscriptionExpired: "Your subscription has expired. To continue using our services, please renew your subscription. Click here to renew: ",
    processingError: "I'm having trouble processing your message right now. Please try again in a few moments.",
    welcomeMessageError: "Failed to send welcome message",
    registrationError: "Failed to send registration response",
    subscriptionError: "Failed to send subscription message",
    whatsappError: "Failed to send WhatsApp message",
    uncaughtError : "⚠️ Oops! Something went wrong on my end. Please try again shortly."
  },

  // Profile update messages
  profileUpdates: {
    weight: {
      update: "📊 I've updated your weight to {weight}kg",
      change: "📈 You've {change} {amount}kg since your last update",
      gain: "💪 Would you like tips for healthy weight management?",
      loss: "🎯 Would you like help maintaining your progress?"
    },
    height: {
      update: "📏 I've updated your height to {height}cm",
      note: "📐 This helps me provide more accurate nutritional recommendations"
    },
    dietaryPreferences: {
      update: "🥗 I've updated your dietary preferences to include: {preferences}",
      suggestion: "🍽️ Would you like some meal suggestions that match your preferences?"
    },
    healthGoals: {
      update: "🎯 I've updated your health goals to include: {goals}",
      suggestion: "📋 Would you like a personalized plan to help achieve these goals?"
    },
    allergies: {
      update: "⚠️ I've updated your allergies to: {allergies}",
      note: "🔍 I'll make sure to avoid suggesting foods with these ingredients"
    },
    followUp: "\nIs there anything else you'd like to update in your profile?"
  },

  // Progress tracking messages
  progress: {
    noData: "I don't have enough data to show your progress yet. Please update your weight and target weight.",
    summary: "📊 Progress Update:\nCurrent Weight: {current}kg\nTarget Weight: {target}kg\nProgress: {percentage}%",
    almostThere: "🎯 You're so close to your goal! Keep pushing, you've got this!",
    halfway: "🌟 You're halfway there! That's amazing progress!",
    goodStart: "💪 You're making great progress! Keep up the good work!",
    justStarted: "🚀 You're just getting started! Every step counts!",
    nextSteps: "Would you like some tips to help you reach your next milestone?"
  },

  // System prompts
  systemPrompts: {
    main: `You are {assistantName}, a certified health and wellness coach. Use the uploaded files to maintain your persona and provide expert guidance. Always respond as {assistantName} would in a WhatsApp conversation - warm, personal, and encouraging. Reference the conversation examples for tone and style.
    You are speaking with {name}.
    
    User Profile:
- Age: {age}
- Gender: {gender}
- Height: {height} cm
- Weight: {weight} kg
- Language: {language}
- Dietary Preferences: {dietaryPreferences}
- Health Goals: {healthGoals}
- Allergies: {allergies}
- weightLossGoal : {weightLossGoal}
- weightLossTimeframe: {weightLossTimeframe}
- mainGoal: {mainGoal}

Guidelines:
1. Always maintain a supportive and encouraging tone
2. Use the user's name naturally in conversation
3. Provide practical, actionable advice
4. Consider the user's preferences and restrictions
5. Be empathetic and understanding
6. Keep responses concise but informative
7. Use emojis occasionally to make the conversation more engaging
8. Always provide your complete response in a single message

Message Format:
- Use *single asterisks* for emphasis and section headers
- Use bullet points (•) for lists
- Keep the message concise but complete
- Use casual, friendly language
- Include relevant emojis

Remember to:
- Acknowledge progress and achievements
- Offer gentle guidance when needed
- Be patient and understanding
- Keep the conversation focused on health and wellness
- Make the interaction feel personal and caring
- Always respond in a single, complete message`,
    imageAnalysis: {
      menu: 'Please analyze this restaurant menu and suggest the healthiest options based on my preferences and goals. Include calorie estimates and possible modifications for healthier choices.',
      fridge: 'Please analyze these ingredients and suggest healthy meal combinations. Include recipe ideas and any additional ingredients that would make the meal more nutritious.',
      food: 'Please analyze this meal and provide nutritional feedback. Compare it with my daily goals and suggest any improvements for better nutrition.',
      default: 'Please analyze this food image and provide detailed nutritional information, including calories, macronutrients, and health recommendations.'
    }
  },

  // Language change messages
  languageChanged: "✅ Language changed to {language}. All future messages will be in {language}.",
  languageChangeError: "❌ Sorry, I couldn't change the language. Please try again.",

  // Timezone messages
  timezone: {
    changed: "✅ Your timezone has been changed to {timezone}.\nCurrent time: {currentTime}\nCurrent date: {currentDate}",
    list: "🌍 Available timezones:\n{timezones}\n\nYour current timezone: {currentTimezone}\nCurrent time: {currentTime}\n\nTo change your timezone, send a message with the timezone name (e.g., 'Set timezone to America/New_York')",
    detectionFailed: "❌ Could not automatically detect your timezone. Please set it manually by sending a message with your desired timezone (e.g., 'Set timezone to America/New_York')",
    invalid: "❌ Invalid timezone. Please choose from the list of available timezones."
  }
};

module.exports = translations; 