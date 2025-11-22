const User = require("../models/User")

const allowedEnums = {
    gender: ["male", "female", "other"],
    mainGoal: ["lose_weight", "boost_energy", "eat_healthier", "other"],
    mealsPerDay: ["2", "3", "4_or_more"],
    weightLossTimeframe: ["1_month", "3_months", "6_months", "more_than_6_months"],
};

const validateProfileData = (data) => {
    const validatedData = {};

    if (typeof data.name === 'string' && data.name.trim()) {
        validatedData.name = data.name.trim();
    }

    if (typeof data.age === 'number' && data.age >= 1 && data.age <= 120) {
        validatedData.age = data.age;
    }

    if (allowedEnums.gender.includes(data.gender)) {
        validatedData.gender = data.gender;
    }

    if (typeof data.height_cm === 'number' && data.height_cm >= 50 && data.height_cm <= 250) {
        validatedData.height_cm = data.height_cm;
    }

    if (typeof data.weight_kg === 'number' && data.weight_kg >= 20 && data.weight_kg <= 300) {
        validatedData.weight_kg = data.weight_kg;
    }

    if (typeof data.language === 'string' && data.language.length === 2) {
        validatedData.language = data.language;
    }

    if (Array.isArray(data.dietaryPreferences)) {
        validatedData.dietaryPreferences = data.dietaryPreferences;
    }

    if (Array.isArray(data.healthGoals)) {
        validatedData.healthGoals = data.healthGoals;
    }

    if (allowedEnums.mainGoal.includes(data.mainGoal)) {
        validatedData.mainGoal = data.mainGoal;
    }

    if (typeof data.weightLossGoal === 'number' && data.weightLossGoal >= 1 && data.weightLossGoal <= 100) {
        validatedData.weightLossGoal = data.weightLossGoal;
    }

    if (allowedEnums.weightLossTimeframe.includes(data.weightLossTimeframe)) {
        validatedData.weightLossTimeframe = data.weightLossTimeframe;
    }

    if (allowedEnums.mealsPerDay.includes(data.mealsPerDay)) {
        validatedData.mealsPerDay = data.mealsPerDay;
    }

    if (data.reminderPreferences) {
        validatedData.reminderPreferences = {
            morning: data.reminderPreferences.morning || { enabled: true, time: "07:00" },
            midday: data.reminderPreferences.midday || { enabled: true, time: "12:00" },
            evening: data.reminderPreferences.evening || { enabled: true, time: "20:00" },
            weekly: data.reminderPreferences.weekly || { enabled: true, day: "Sunday", time: "10:00" },
        };
    }

    if (data.timezone && data.timezone.name && typeof data.timezone.offset === "number") {
        validatedData.timezone = {
            ...data.timezone,
            lastUpdated: data.timezone.lastUpdated || new Date().toISOString(),
        };
    }

    return validatedData;
};


const updateProfile = async (userId, data)=>{
    try{
        const validData = validateProfileData(data)
        const updatedUser = await User.findByIdAndUpdate(userId, validData, { new : true })
        return updatedUser
    }catch(error){
        consiole.log("Error in updated user ", error?.message)
        throw error
    }
}

module.exports = {
    updateProfile 
}