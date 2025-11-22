// const { subscribe } = require("../languages/en");

const config = {
  projectName: process.env.PROJECT_NAME || "Adiblonder",
  projectShortName: process.env.PROJECT_SHORT_NAME || "Adi",
  projectDescription: process.env.PROJECT_DESCRIPTION || "Your personal nutrition assistant",
  subscriptionUrl: process.env.SUBSCRIPTION_URL || "Your personal nutrition assistant",
  MESSAGE_SEND_CONFIG: {
    MAX_RETRIES: 5,
    INITIAL_RETRY_DELAY: 2000,
    MAX_RETRY_DELAY: 30000,
    FALLBACK_MESSAGE: "I'm having trouble connecting right now. Please try again in a few minutes.",
    QUEUE_MESSAGE: "Your message has been received. I'll respond as soon as I can reconnect.",
    CRITICAL_MESSAGE_TYPES: ['queue_notification', 'error_notification', 'registration'],
    CIRCUIT_BREAKER_THRESHOLD: 3,
    CIRCUIT_BREAKER_TIMEOUT: 60000,
    TOKEN_REFRESH_BUFFER: 300000,
    TOKEN_REFRESH_INTERVAL: 3600000 
  },
  JWT_SECRET : process.env.JWT_SECRET || '',
  expiresIn : process.env.EXPIRES_IN || '7d',
  assistantName : process.env.ASSISTANT_SHORT_NAME || "Adi Blonder",
  AI_ASSISTANT_ID : process.env.AI_ASSISTANT_ID || null,
  DIET_VECTOR_DB_ID : process.env.DIET_VECTOR_DB_ID || null,
  needDietPlanPdf : process.env.NEED_DIET_PLAN_PDF==="true" || false,

  inputTokenCost : process.env.INPUT_TOKEN_PRICE || 0,
  outputTokenCost : process.env.OUTPUT_TOKEN_PRICE || 0

};

module.exports = config; 