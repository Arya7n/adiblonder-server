const fs = require('fs');
const path = require('path');

// Load all language files
const languages = {
  en: require('./en'),
  es: require('./es'),
  fr: require('./fr'),
  de: require('./de'),
  it: require('./it'),
  hi: require('./hi'),
  pa: require('./pa'),
  he: require('./he'),
};

/**
 * Get translation for a given key and language
 * @param {string} key - The translation key
 * @param {string} language - The language code (defaults to 'en')
 * @param {Object} variables - Variables to replace in the translation
 * @returns {string} The translated text
 */
const getTranslation = (key, language = 'en', variables = {}) => {
  // Default to English if language not found
  const lang = languages[language] || languages.en;
  
  // Get the translation
  let translation = key.split('.').reduce((obj, k) => obj && obj[k], lang);
  
  // If translation not found, try English
  if (!translation && language !== 'en') {
      translation = key.split('.').reduce((obj, k) => obj && obj[k], languages.en);
  }
  
  // If still not found, return the key
  if (!translation) {
      console.warn(`Translation not found for key: ${key} in language: ${language}`);
      return key;
  }

  // Defensive: Only replace if translation is a string
  if (typeof translation !== 'string') {
      return translation;
  }

  // Replace variables in the translation
  return translation.replace(/\{(\w+)\}/g, (match, key) => variables[key] || match);
};

module.exports = {
  getTranslation,
  languages
}; 