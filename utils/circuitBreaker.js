const { MESSAGE_SEND_CONFIG } = require('../config/app');

// Circuit breaker state
let circuitBreakerState = {
  failures: 0,
  lastFailureTime: null,
  isOpen: false,
  bypassUntil: null
};

// Function to check if circuit breaker is open
const isCircuitBreakerOpen = (messageType = null) => {
  // Allow bypass for critical messages
  if (messageType && MESSAGE_SEND_CONFIG.CRITICAL_MESSAGE_TYPES.includes(messageType)) {
    return false;
  }

  if (!circuitBreakerState.isOpen) return false;
  
  const now = Date.now();
  
  // Check if bypass period is active
  if (circuitBreakerState.bypassUntil && now < circuitBreakerState.bypassUntil) {
    return false;
  }
  
  if (now - circuitBreakerState.lastFailureTime > MESSAGE_SEND_CONFIG.CIRCUIT_BREAKER_TIMEOUT) {
    // Reset circuit breaker after timeout
    circuitBreakerState = {
      failures: 0,
      lastFailureTime: null,
      isOpen: false,
      bypassUntil: null
    };
    return false;
  }
  
  return true;
};

// Function to record failure and potentially open circuit breaker
const recordFailure = () => {
  circuitBreakerState.failures++;
  circuitBreakerState.lastFailureTime = Date.now();
  
  if (circuitBreakerState.failures >= MESSAGE_SEND_CONFIG.CIRCUIT_BREAKER_THRESHOLD) {
    circuitBreakerState.isOpen = true;
    // Set bypass period for critical messages
    circuitBreakerState.bypassUntil = Date.now() + 30000; // 30 seconds bypass
    console.error('🔒 Circuit breaker opened due to repeated failures');
  }
};

// Function to record success and reset circuit breaker
const recordSuccess = () => {
  circuitBreakerState = {
    failures: 0,
    lastFailureTime: null,
    isOpen: false,
    bypassUntil: null
  };
};

module.exports = {
  isCircuitBreakerOpen,
  recordFailure,
  recordSuccess
}; 