const axios = require('axios');
const { MESSAGE_SEND_CONFIG } = require('../config/app');

// WhatsApp API configuration
const META_CLIENT_ID = process.env.META_CLIENT_ID;
const META_CLIENT_SECRET = process.env.META_CLIENT_SECRET;
const META_EXCHANGE_TOKEN = process.env.META_EXCHANGE_TOKEN;
const WHATSAPP_API_VERSION = process.env.WHATSAPP_API_VERSION || 'v18.0';

// Token state tracking
let tokenState = {
  accessToken: null,
  expiryTime: null,
  lastRefreshTime: null,
  refreshCount: 0,
  errors: []
};

// Function to log token state
const logTokenState = () => {
  const now = Date.now();
  const timeUntilExpiry = tokenState.expiryTime ? tokenState.expiryTime - now : 'N/A';
  const timeSinceLastRefresh = tokenState.lastRefreshTime ? now - tokenState.lastRefreshTime : 'N/A';

  const expiryDate = new Date(tokenState.expiryTime);
  const lastRefreshDate = new Date(tokenState.lastRefreshTime);

  console.log('🔑 Token State:');
  console.log(`   Access Token: ${tokenState.accessToken ? 'Present' : 'Missing'}`);
  console.log(`   Expiry Time: ${isNaN(expiryDate) ? 'N/A' : expiryDate.toISOString()}`);
  console.log(`   Time Until Expiry: ${timeUntilExpiry}ms`);
  console.log(`   Last Refresh: ${isNaN(lastRefreshDate) ? 'N/A' : lastRefreshDate.toISOString()}`);
  console.log(`   Time Since Last Refresh: ${timeSinceLastRefresh}ms`);
  console.log(`   Refresh Count: ${tokenState.refreshCount}`);
  console.log(`   Recent Errors: ${tokenState.errors.length}`);
};

// Function to check if token needs refresh
const shouldRefreshToken = () => {
  const now = Date.now();
  
  // If no token exists, we need to refresh
  if (!tokenState.accessToken) {
    // console.log('🔄 No token exists, refresh needed');
    return true;
  }
  
  // If token is expired, we need to refresh
  if (now >= tokenState.expiryTime) {
    // console.log('🔄 Token is expired, refresh needed');
    return true;
  }
  
  // If token is close to expiring (within buffer time), refresh
  if (tokenState.expiryTime - now < MESSAGE_SEND_CONFIG.TOKEN_REFRESH_BUFFER) {
    // console.log('🔄 Token is close to expiring, refresh needed');
    return true;
  }
  
  // If it's been too long since last refresh, refresh
  if (now - tokenState.lastRefreshTime > MESSAGE_SEND_CONFIG.TOKEN_REFRESH_INTERVAL) {
    // console.log('🔄 Token refresh interval reached, refresh needed');
    return true;
  }
  
  return false;
};

// Function to get WhatsApp access token with enhanced error handling
const getWhatsAppAccessToken = async () => {
  try {
    // console.log('🔄 Starting getWhatsAppAccessToken function');
    const expiryDate = tokenState.expiryTime ? new Date(tokenState.expiryTime) : null;
    const lastRefreshDate = tokenState.lastRefreshTime ? new Date(tokenState.lastRefreshTime) : null;
    console.log('   Current token state:', {
      hasToken: !!tokenState.accessToken,
      expiryTime: expiryDate && !isNaN(expiryDate) ? expiryDate.toISOString() : 'N/A',
      lastRefresh: lastRefreshDate && !isNaN(lastRefreshDate) ? lastRefreshDate.toISOString() : 'N/A'
    });

    // Check if we need to refresh the token
    if (!shouldRefreshToken()) {
      console.log('✅ Using existing token');
      return tokenState.accessToken;
    }

    console.log('🔄 Starting token refresh process');
    // console.log('   Using API version:', WHATSAPP_API_VERSION);
    // console.log('   Client ID:', META_CLIENT_ID ? 'Present' : 'Missing');
    // console.log('   Client Secret:', META_CLIENT_SECRET ? 'Present' : 'Missing');
    // console.log('   Exchange Token:', META_EXCHANGE_TOKEN ? 'Present' : 'Missing');

    const response = await axios.get(`https://graph.facebook.com/${WHATSAPP_API_VERSION}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: META_CLIENT_ID,
        client_secret: META_CLIENT_SECRET,
        fb_exchange_token: META_EXCHANGE_TOKEN
      },
      timeout: 10000,
      validateStatus: function (status) {
        return status >= 200 && status < 300;
      }
    });

    // console.log('✅ Token refresh response received');
    // console.log('   Response status:', response.status);
    // console.log('   Response data:', {
    //   hasToken: !!response.data.access_token,
    //   expiresIn: response.data.expires_in
    // });

    // Update token state
    tokenState = {
      accessToken: response.data.access_token,
      expiryTime: Date.now() + (response.data.expires_in * 1000),
      lastRefreshTime: Date.now(),
      refreshCount: tokenState.refreshCount + 1,
      errors: tokenState.errors.slice(-5) // Keep last 5 errors
    };

    const newExpiryDate = new Date(tokenState.expiryTime);
    console.log('✅ Token state updated');
    console.log('   New expiry time:', !isNaN(newExpiryDate) ? newExpiryDate.toISOString() : 'N/A');
    
    return tokenState.accessToken;
  } catch (error) {
    console.error('❌ Error in getWhatsAppAccessToken:', error.message);
    
    // Record error in token state
    tokenState.errors.push({
      time: Date.now(),
      message: error.message,
      code: error.response?.data?.error?.code,
      type: error.response?.data?.error?.type
    });
    
    // Enhanced error logging
    if (error.response) {
      // console.error('Error response data:', error.response.data);
      // console.error('Error response status:', error.response.status);
      // console.error('Error response headers:', error.response.headers);
    }

    throw error;
  }
};

module.exports = {
  getWhatsAppAccessToken,
  logTokenState
}; 