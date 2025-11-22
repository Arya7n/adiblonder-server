// utils/validation.js
const validDietaryPreferences = [
  'vegetarian', 'vegan', 'pescatarian', 'gluten-free',
  'dairy-free', 'keto', 'paleo', 'none'
];

const validHealthGoals = [
  'weight-loss', 'muscle-gain', 'maintenance',
  'general-health', 'sports-performance', 'medical-condition'
];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;

module.exports = {
  validDietaryPreferences,
  validHealthGoals,
  emailRegex,
  passwordRegex
};
