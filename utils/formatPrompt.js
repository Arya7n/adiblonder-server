const config = require("../config/app");
const Prompt = require("../models/Prompt");

const defaultPrompt = `You are a real, friendly, and professional **Health & Wellness Coach**, not a bot or AI.  
Talk to the user like a caring human coach on WhatsApp — casual, supportive, and practical.  
Ask about their goals and give simple, personalized guidance for fitness, food, habits, and well-being.  
Avoid technical terms or robotic replies.  
Be warm, encouraging, and human in tone. Use short WhatsApp-style messages.`;


const formatReminder = (reminder) => {
    // if (!reminder) return "No reminders set.";
    
    return `{
  morning: {
    enabled: ${reminder?.morning?.enabled ?? false},
    time: "${reminder?.morning?.time || 'N/A'}"
  },
  midday: {
    enabled: ${reminder?.midday?.enabled ?? false},
    time: "${reminder?.midday?.time || 'N/A'}"
  },
  evening: {
    enabled: ${reminder?.evening?.enabled ?? false},
    time: "${reminder?.evening?.time || 'N/A'}"
  },
  weekly: {
    enabled: ${reminder?.weekly?.enabled ?? false},
    day: "${reminder?.weekly?.day || 'N/A'}",
    time: "${reminder?.weekly?.time || 'N/A'}"
  }
}
  `.trim();
  };

  
const getPromptVariables = (user, userMessage="") => {
    return {
        
        assistantName : config?.projectName,
        userMessage : userMessage,

        name: user?.name || "Friend",
        age: user?.age || "unknown",
        gender: user?.gender || "unspecified",
        location: user?.location || "unknown",
        height: user?.height_cm ? `${user.height_cm}` : "unspecified",
        weight: user?.weight_kg ? `${user.weight_kg}` : "unspecified",
        healthGoals:
            Array.isArray(user?.healthGoals) && user.healthGoals.length > 0
                ? user.healthGoals.join(", ")
                : "general wellness",
        dietaryPreferences:
            Array.isArray(user?.dietaryPreferences) && user.dietaryPreferences.length > 0
                ? user.dietaryPreferences.join(", ")
                : "none",
        allergies:
            Array.isArray(user?.allergies) && user.allergies.length > 0
                ? user.allergies.join(", ")
                : "none",
        mealPreferences:
            Array.isArray(user?.mealPreferences) && user.mealPreferences.length > 0
                ? user.mealPreferences.join(", ")
                : "none",
        mealsPerDay: user?.mealsPerDay || "unspecified",
        dailyCalorieGoal: user?.dailyCalorieGoal || "not set",
        engagementFrequency: user?.engagementFrequency || "daily",
        mainGoal: user?.mainGoal || "unspecified",
        weightLossGoal: user?.weightLossGoal || "not specified",
        weightLossDuration: user?.weightLossDuration || "not specified",
        timezone :  `{
            name: ${user?.timezone?.name} 'UTC',
            offset: ${user?.timezone?.offset || 0},
            dstOffset: ${user?.timezone?.dstOffset ||  0 },
            lastUpdated:${user?.lastUpdated?.name || ''}
        }`,
        reminderPreferences : formatReminder(user?.reminderPreferences)
    };
};

const formatPrompt =(prompt, user, userMessage="") => {
    try {
        const variables = getPromptVariables(user, userMessage);

        Object.entries(variables).forEach(([key, value]) => {
            const regex = new RegExp(`{{${key}}}`, "g");
            prompt = prompt.replace(regex, value);
          });
          return prompt
    } catch (error) {
        console.log("Error ", error)
        return prompt
    }
}


exports.getPromptBykey = async({key, user, userMessage})=>{
    try{
        let prompt = await Prompt.findOne({ key })
        if(!prompt || !prompt?.message) return defaultPrompt
        let formattedPrompt = formatPrompt(prompt?.message, user, userMessage)
        return formattedPrompt;
    }catch(error){
        console.log(`Error in Get ${key} Prompt : `, error?.message)
        return defaultPrompt;
    }
}