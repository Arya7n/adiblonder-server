const axios = require('axios');
const { MESSAGE_SEND_CONFIG } = require('../config/app');
const { isCircuitBreakerOpen, recordFailure, recordSuccess } = require('./circuitBreaker');
const { getWhatsAppAccessToken } = require('./tokenManager');
const Chat = require('../models/Chat');
const User = require('../models/User');

// Add message queue for failed sends
let messageQueue = [];

// Function to process message queue
const processMessageQueue = async () => {
  if (messageQueue.length === 0) return;

  console.log(`📬 Processing message queue (${messageQueue.length} messages)`);

  while (messageQueue.length > 0) {
    const { to, message, messageType, attempts = 0 } = messageQueue[0];

    try {
      if (attempts >= MESSAGE_SEND_CONFIG.MAX_RETRIES) {
        console.log(`❌ Message to ${to} failed after ${attempts} attempts, removing from queue`);
        messageQueue.shift();
        continue;
      }

      // await sendWhatsAppMessage(to, message, messageType);
      messageQueue.shift(); // Remove successful message
      console.log('✅ Message sent successfully from queue');
    } catch (error) {
      console.error('❌ Failed to send queued message:', error.message);
      messageQueue[0].attempts = attempts + 1;

      // Wait before next attempt
      const delay = calculateBackoffDelay(attempts);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Function to calculate exponential backoff with jitter
const calculateBackoffDelay = (attempt) => {
  const exponentialDelay = Math.min(
    MESSAGE_SEND_CONFIG.INITIAL_RETRY_DELAY * Math.pow(2, attempt - 1),
    MESSAGE_SEND_CONFIG.MAX_RETRY_DELAY
  );

  // Add jitter (±20%)
  const jitter = exponentialDelay * 0.2;
  return exponentialDelay + (Math.random() * jitter * 2 - jitter);
};

// Function to send WhatsApp message with enhanced error handling
const sendWhatsAppMessage = async (to, message, messageType = null) => {
  if (!message || typeof message !== 'string') {
    console.error('sendWhatsAppMessage: message is not a string:', message);
    return;
  }
  let retryCount = 0;
  console.log('📤 Starting sendWhatsAppMessage function');
  console.log('   To:', to);
  console.log('   Message Type:', messageType);
  console.log('   WHATSAPP_SEND_URL:', process.env.WHATSAPP_SEND_URL);

  // Split message into chunks
  const MAX_CHUNK_LENGTH = 1000; // WhatsApp's limit is 4096, but we'll use 1000 for better readability
  const messageChunks = [];

  const user = await User.findOne({ phoneNumber: to })

  // Split by double newlines first to preserve paragraph structure
  const paragraphs = message.split('\n\n');
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length + 2 <= MAX_CHUNK_LENGTH) {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    } else {
      if (currentChunk) {
        messageChunks.push(currentChunk);
      }
      currentChunk = paragraph;
    }
  }

  if (currentChunk) {
    messageChunks.push(currentChunk);
  }

  // console.log(`   Message split into ${messageChunks.length} chunks`);

  // Send each chunk with a small delay between them
  for (let i = 0; i < messageChunks.length; i++) {
    const chunk = messageChunks[i];
    // console.log(`   Sending chunk ${i + 1}/${messageChunks.length}`);

    while (retryCount < MESSAGE_SEND_CONFIG.MAX_RETRIES) {
      try {
        // Check circuit breaker with message type
        // if (isCircuitBreakerOpen(messageType)) {
        //   // console.log('⚠️ Circuit breaker is open, queueing message');
        //   messageQueue.push({ to, message: chunk, messageType });

        //   // Send queue notification if this is the first queued message
        //   if (messageQueue.length === 1) {
        //     try {
        //       await sendWhatsAppMessage(
        //         to,
        //         MESSAGE_SEND_CONFIG.QUEUE_MESSAGE,
        //         'queue_notification'
        //       );
        //     } catch (error) {
        //       console.error('❌ Failed to send queue notification:', error.message);
        //     }
        //   }

        //   throw new Error('Circuit breaker is open - message queued');
        // }

        // console.log('🔄 Getting WhatsApp access token...');

        const accessToken = await getWhatsAppAccessToken();
        console.log('✅ Got access token:', accessToken ? 'Token received' : 'No token');
        console.log('✅ check length:', messageChunks?.length);
        console.log('📤 Sending message to WhatsApp API...');
        const response = await axios.post(process.env.WHATSAPP_SEND_URL, {
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: { body: chunk }
        }, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });

        try {
          const chatEntry = new Chat({
            role : "assistant",
            userId: user?._id,
            aiReply: chunk,
            whatsappMessageId: response?.data?.messages[0]?.id,
            timestamp: new Date(),
          })

          await chatEntry.save()
          console.log("meesage save in chat")
        } catch (error) {
          console.log("Eror in Saving Chat", error)
        }
        // console.log(`✅ WhatsApp message chunk ${i + 1}/${messageChunks.length} sent successfully to ${to}`);
        // console.log('   Response:', response.data);

        // Record success and reset circuit breaker
        recordSuccess();

        // Add a small delay between chunks (except for the last chunk)
        if (i < messageChunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }

        break; // Successfully sent chunk, move to next chunk
      } catch (error) {
        retryCount++;
        // console.error(`❌ Failed to send WhatsApp message chunk ${i + 1}/${messageChunks.length} (Attempt ${retryCount}/${MESSAGE_SEND_CONFIG.MAX_RETRIES}):`, error.message);
        console.log("ctah count", retryCount)
        if (error.response) {
          // console.error('Error response data:', error.response.data);
          console.error('Error response statusss:', error.response.status);
          // console.error('Error response headers:', error.response.headers);
        }
        // Record failure for circuit breaker
        recordFailure();

        if (retryCount < MESSAGE_SEND_CONFIG.MAX_RETRIES) {
          const retryDelay = calculateBackoffDelay(retryCount);
          console.log(`⏳ Waiting ${Math.round(retryDelay)}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          continue;
        }

        if (retryCount >= MESSAGE_SEND_CONFIG.MAX_RETRIES) {
          console.log('⚠️ Max retries reached, queueing message chunk');
          messageQueue.push({ to, message: chunk, messageType });
          throw new Error(`Failed to send WhatsApp message chunk after ${MESSAGE_SEND_CONFIG.MAX_RETRIES} attempts: ${error.message}`);
        }
      } finally {
        console.log("retry count", retryCount)
        console.log("Phone number", to)
      }
    }
  }

  // If we have queued messages, try to process them
  if (messageQueue.length > 0) {
    // processMessageQueue().catch(error => {
    //   // console.error('❌ Error processing message queue:', error.message);
    // });
  }
};

// Upload document to WhatsApp servers
const sendWhatsAppMedia = async ({ to, mediaUrl, mediaType, filename = null, caption = null, fileContent}) => {
  let retryCount = 0;
  console.log('📤 Starting sendWhatsAppMedia function');
  console.log('   To:', to);
  console.log('   Media Type:', mediaType);
  console.log('   Media URL:', mediaUrl);

  const user = await User.findOne({ phoneNumber: to });

  while (retryCount < MESSAGE_SEND_CONFIG.MAX_RETRIES) {
    try {
      const accessToken = await getWhatsAppAccessToken();
      console.log('✅ Got access token:', accessToken ? 'Token received' : 'No token');

      let messagePayload = {
        messaging_product: 'whatsapp',
        to: to,
        type: mediaType,
        [mediaType]: {
          link: mediaUrl
        }
      };

      // Optional filename for documents
      if (mediaType === 'document' && filename) {
        messagePayload.document.filename = filename;
      }

      // Optional caption for image/video
      if ((mediaType === 'image' || mediaType === 'video') && caption) {
        messagePayload[mediaType].caption = caption;
      }

      const response = await axios.post(process.env.WHATSAPP_SEND_URL, messagePayload, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      // Save media message to chat
      try {
        const chatEntry = new Chat({
          role : "assistant",
          userId: user?._id,
          aiReply: fileContent,
          whatsappMessageId: response?.data?.messages[0]?.id,
          timestamp: new Date(),
          mediaUrl: mediaUrl,
          mediaType: "text"
        });

        await chatEntry.save();
        console.log("✅ Media message saved in chat");
      } catch (error) {
        console.log("❌ Error saving media chat:", error);
      }

      recordSuccess();
      break; // success, exit retry loop

    } catch (error) {
      retryCount++;
      console.error(`❌ Error sending media (attempt ${retryCount}):`, error.message);
      if (error.response) {
        console.error('Error response:', error.response.status, error.response.data);
      }

      recordFailure();

      if (retryCount < MESSAGE_SEND_CONFIG.MAX_RETRIES) {
        const retryDelay = calculateBackoffDelay(retryCount);
        console.log(`⏳ Retrying in ${retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        console.log('⚠️ Max retries reached, media message failed');
        throw new Error(`Failed to send media message after ${retryCount} attempts`);
      }
    } finally {
      console.log("Retry count:", retryCount);
      console.log("Phone number:", to);
    }
  }
};

/**
 * Send WhatsApp interactive button message for enum attributes (multi-language supported).
 * @param {string} phoneNumber - The user's phone number (with country code).
 * @param {string} promptText - The prompt/question to show above the buttons (should be translated already).
 * @param {Array<{value: string, label: string}>} options - Array of options, each with a value (to store) and label (to display, already translated).
 *
 * Example usage:
 *   await sendEnumOptionsButtons(
 *     user.phoneNumber,
 *     getTranslation('registration.gender', user.language),
 *     [
 *       { value: 'male', label: getTranslation('gender.male', user.language) },
 *       { value: 'female', label: getTranslation('gender.female', user.language) },
 *       { value: 'other', label: getTranslation('gender.other', user.language) }
 *     ]
 *   );
 */
async function sendEnumOptionsButtons(phoneNumber, promptText, options) {
  const MAX_TITLE_LENGTH = 25;
  const MAX_BUTTONS = 3;

  const buttons = options.slice(0, MAX_BUTTONS).map(opt => ({
    type: 'reply',
    reply: {
      id: opt.value,
      title: opt.label.length > MAX_TITLE_LENGTH
        ? opt.label.slice(0, MAX_TITLE_LENGTH - 1) + '…'
        : opt.label
    }
  }));

  const payload = {
    messaging_product: 'whatsapp',
    to: phoneNumber,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: promptText },
      action: { buttons }
    }
  };

  const accessToken = await getWhatsAppAccessToken();

  try {
    await axios.post(process.env.WHATSAPP_SEND_URL, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('❌ WhatsApp API Error:', error?.response?.data || error.message);
    throw error;
  }
}

// Function to check if user has exceeded daily message limit
const MESSAGE_LIMIT = 10; // Default daily limit for non-subscribed users
const SUBSCRIPTION_URL = process.env.STRIPE_PAYMENT_LINK || 'https://your-subscription-link.com';

const checkMessageLimit = async (user) => {
  // If user is subscribed, allow unlimited messages
  if (user.isSubscribed) {
    return { canSend: true };
  }

  // Count messages sent today
  const Chat = require('../models/Chat');
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const messageCount = await Chat.countDocuments({
    userId: user._id,
    timestamp: { $gte: startOfDay, $lte: endOfDay }
  });

  if (messageCount >= MESSAGE_LIMIT) {
    return {
      canSend: false,
      message: (user.language && require(`../languages/${user.language}`)?.errors?.messageLimit) ||
        "You've reached your daily message limit of 10 messages. Subscribe to continue chatting! Click here to subscribe: " + SUBSCRIPTION_URL
    };
  }

  return { canSend: true };
};

module.exports = {
  sendWhatsAppMessage,
  sendWhatsAppMedia,
  processMessageQueue,
  sendEnumOptionsButtons,
  checkMessageLimit
}; 