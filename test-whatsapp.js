require('dotenv').config();
const { sendWhatsAppMessage } = require('./utils/whatsapp');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// WhatsApp API configuration
const WHATSAPP_SEND_URL = process.env.WHATSAPP_SEND_URL;
const WHATSAPP_API_VERSION = 'v23.0';
const META_CLIENT_ID = process.env.META_CLIENT_ID;
const META_CLIENT_SECRET = process.env.META_CLIENT_SECRET;
const META_EXCHANGE_TOKEN = process.env.META_EXCHANGE_TOKEN;

// Add token state tracking
let tokenState = {
  accessToken: null,
  expiryTime: null,
  lastRefreshTime: null,
  refreshCount: 0,
  errors: []
};

// Function to get WhatsApp access token
const getWhatsAppAccessToken = async () => {
  try {
    console.log('🔄 Starting getWhatsAppAccessToken function');
    console.log('   Current token state:', {
      hasToken: !!tokenState.accessToken,
      expiryTime: tokenState.expiryTime ? new Date(tokenState.expiryTime).toISOString() : 'N/A',
      lastRefresh: tokenState.lastRefreshTime ? new Date(tokenState.lastRefreshTime).toISOString() : 'N/A'
    });

    // If we have a valid token, use it
    if (tokenState.accessToken && tokenState.expiryTime && Date.now() < tokenState.expiryTime) {
      console.log('✅ Using existing token');
      return tokenState.accessToken;
    }

    console.log('🔄 Starting token refresh process');
    console.log('   Using API version:', WHATSAPP_API_VERSION);
    console.log('   Client ID:', META_CLIENT_ID ? 'Present' : 'Missing');
    console.log('   Client Secret:', META_CLIENT_SECRET ? 'Present' : 'Missing');
    console.log('   Exchange Token:', META_EXCHANGE_TOKEN ? 'Present' : 'Missing');

    const response = await axios.get(`https://graph.facebook.com/${WHATSAPP_API_VERSION}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: META_CLIENT_ID,
        client_secret: META_CLIENT_SECRET,
        fb_exchange_token: META_EXCHANGE_TOKEN
      },
      timeout: 10000
    });

    console.log('✅ Token refresh response received');
    console.log('   Response status:', response.status);
    console.log('   Response data:', {
      hasToken: !!response.data.access_token,
      expiresIn: response.data.expires_in
    });

    // Update token state with default expiry of 1 hour
    tokenState = {
      accessToken: response.data.access_token,
      expiryTime: Date.now() + (3600 * 1000), // Default to 1 hour
      lastRefreshTime: Date.now(),
      refreshCount: tokenState.refreshCount + 1,
      errors: tokenState.errors.slice(-5)
    };

    console.log('✅ Token state updated');
    console.log('   New expiry time:', new Date(tokenState.expiryTime).toISOString());
    
    return tokenState.accessToken;
  } catch (error) {
    console.error('❌ Error in getWhatsAppAccessToken:', error.message);
    if (error.response) {
      console.error('Error response:', error.response.data);
    }
    throw error;
  }
};

async function analyzeFoodImage(imagePath) {
  try {
    console.log('🖼️ Analyzing food image...');
    console.log('📁 Image path:', imagePath);
    
    // Read the image file
    const imageBuffer = fs.readFileSync(imagePath);
    console.log('📊 Image size:', imageBuffer.length, 'bytes');
    
    // Check if image is too large (max 20MB for OpenAI)
    if (imageBuffer.length > 20 * 1024 * 1024) {
      throw new Error('Image size exceeds 20MB limit');
    }

    const base64Image = imageBuffer.toString('base64');
    console.log('🔄 Image converted to base64');

    // Analyze with OpenAI Vision
    console.log('🤖 Sending request to OpenAI...');
    const completion = await openai.chat.completions.create({
      model: "gpt-4-vision",
      messages: [
        {
          role: "system",
          content: "You are a nutrition expert AI assistant. Analyze food images and provide detailed nutritional information. Include: 1) Food items identified, 2) Estimated calories, 3) Macronutrients (protein, carbs, fats), 4) Health insights, and 5) Recommendations. Be specific and accurate."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Please analyze this food image and provide detailed nutritional information."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 500
    });

    console.log('✅ OpenAI response received');
    return completion.choices[0].message.content;
  } catch (error) {
    console.error('❌ Error analyzing food image:', error.message);
    if (error.response) {
      console.error('OpenAI API Error:', error.response.data);
    }
    return "I'm sorry, I couldn't analyze the image at this time. Please make sure the image is clear and try again.";
  }
}

async function testWhatsApp() {
  try {
    console.log('🔍 Testing WhatsApp API Configuration');
    console.log('Environment Variables:');
    console.log('WHATSAPP_SEND_URL:', process.env.WHATSAPP_SEND_URL ? 'Set' : 'Not Set');
    console.log('WHATSAPP_TOKEN:', process.env.WHATSAPP_TOKEN ? 'Set' : 'Not Set');
    console.log('META_CLIENT_ID:', process.env.META_CLIENT_ID ? 'Set' : 'Not Set');
    console.log('META_CLIENT_SECRET:', process.env.META_CLIENT_SECRET ? 'Set' : 'Not Set');
    console.log('META_EXCHANGE_TOKEN:', process.env.META_EXCHANGE_TOKEN ? 'Set' : 'Not Set');

    // Get access token
    const accessToken = await getWhatsAppAccessToken();
    console.log('✅ Got access token:', accessToken ? 'Token received' : 'No token');

    // Test message
    const message = "🍽️ Food Analysis\n\nThis is a test message to verify WhatsApp integration.\n\n💡 This message was sent using the same logic as chatController.";
    
    console.log('\n📤 Sending test message...');
    await sendWhatsAppMessage('919646848501', message);
    console.log('✅ Test message sent successfully');
  } catch (error) {
    console.error('❌ Error testing WhatsApp API:', error.message);
    if (error.response) {
      console.error('Error response:', error.response.data);
    }
  }
}

testWhatsApp(); 