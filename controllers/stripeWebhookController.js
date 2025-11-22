const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const { getTranslation } = require('../languages');
const { detectTimezoneFromPhone, getTimezoneInfo } = require('../utils/timezone');
const { sendWhatsAppMessage } = require('../utils/whatsapp');

async function handleSubscriptionCreated(subscription) {
  try {
    const customer = await stripe.customers.retrieve(subscription.customer);
    console.log('📦 Customer metadata:', customer.metadata);
    // Validate and format dates
    const currentDate = new Date();
    const startDate = subscription.current_period_start ?
      new Date(subscription.current_period_start * 1000) : currentDate;
    const endDate = subscription.current_period_end ?
      new Date(subscription.current_period_end * 1000) : new Date(currentDate.setMonth(currentDate.getMonth() + 1));
    const nextBillingDate = subscription.current_period_end ?
      new Date(subscription.current_period_end * 1000) : new Date(currentDate.setMonth(currentDate.getMonth() + 1));

    // Validate dates
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || isNaN(nextBillingDate.getTime())) {
      console.error('Invalid dates received from Stripe:', {
        startDate: subscription.current_period_start,
        endDate: subscription.current_period_end,
        subscription
      });
      throw new Error('Invalid dates received from Stripe subscription');
    }

    // Try to find user by email first
    let user = await User.findOne({ email: customer.email });
    
    // If not found by email, try to find by phone number
    if (!user && customer.phone) {
      user = await User.findOne({ phoneNumber: customer.phone });
    }
    
    // If still not found, try to find by phone number from metadata
    if (!user) {
      const phoneNumber = customer.metadata.phoneNumber;
      if (phoneNumber) {
        user = await User.findOne({ phoneNumber: phoneNumber });
      }
    }
    
    if (!user) {
      // Create new user if they don't exist
      const timezoneInfo = getTimezoneInfo(customer.metadata.timezone || 'UTC');
      console.log('Customer data:', {
        customer: customer,
        metadata: customer.metadata
      });

      // Helper function to get value from metadata
      let timezone;
      if (customer.metadata?.timeZoneName) {
        timezone = {
          name : customer.metadata?.timeZoneName,
          offset : customer.metadata?.timeZoneOffset ?? 0,
          dstOffset : customer.metadata?.timeZoneDstOffset ?? 0
        }
      }

      const getCustomerValue = (key) => {
        return customer.metadata[key];
      };
      console.log(getCustomerValue('language'), 'getCustomerValue');
      
      console.log("\n\n\n timezone", timezone, "\n\n\n")

      user = new User({
        isRegistered : true,
        registrationStep: 'complete',
        name: customer.name || 'User',
        phoneNumber: customer.phone || getCustomerValue('phoneNumber'),
        email: customer.email,
        language: getCustomerValue('language') || 'en',
        timezone: timezone || timezoneInfo,
        // Required fields with default values
        age: 0,
        gender: '',
        height_cm: 0,
        weight_kg: 0,
        isSubscribed: true,
        subscription: {
          status: 'active',
          startDate: startDate,
          endDate: endDate,
          plan: subscription.items.data[0].price.nickname || 'basic',
          paymentMethod: 'stripe',
          lastPaymentDate: currentDate,
          nextBillingDate: nextBillingDate
        },
        registrationDate: currentDate,
        lastActivity: currentDate,
        engagementFrequency: 'daily',
        status: 'active',
        preferences: {
          notifications: true,
          personalization: true,
          dataSharing: false
        },
        metrics: {
          totalMessages: 0,
          lastMessageDate: null,
          averageResponseTime: 0
        }
      });

      try {
        await user.save();
        console.log('✅ New user created successfully:', user.phoneNumber);
      } catch (error) {
        if (error.code === 11000) {
          // If duplicate key error, try to find the user again
          user = await User.findOne({ phoneNumber: user.phoneNumber });
          if (!user) {
            throw new Error('Failed to create or find user after duplicate key error');
          }
        } else {
          throw error;
        }
      }
    }

    // Update subscription information for both new and existing users
    user.isSubscribed = true;
    user.subscription = {
      status: 'active',
      startDate: startDate,
      endDate: endDate,
      plan: subscription.items.data[0].price.nickname || 'basic',
      paymentMethod: 'stripe',
      lastPaymentDate: currentDate,
      nextBillingDate: nextBillingDate
    };

    // Update email if it's not set
    if (!user.email && customer.email) {
      user.email = customer.email;
    }

    await user.save();
    console.log('✅ User subscription updated successfully:', user.phoneNumber);

    // Send welcome message via WhatsApp if phone number is available and this is a new subscription
    if (user.phoneNumber && subscription.status === 'active') {
      // const welcomeMessage = getTranslation('registration.welcomeMessage', user.language, {
      //   projectName: process.env.PROJECT_NAME,
      //   name: user.name,
      //   language: user.language,
      //   timezone: user.timezone.name
      // });

      const introMessage = getTranslation('registration.introMessage', user.language, {
        projectName: process.env.PROJECT_NAME,
      });

      try {
        // await sendWhatsAppMessage(user.phoneNumber, welcomeMessage);
        await sendWhatsAppMessage(user.phoneNumber, introMessage);
        console.log('✅ Welcome message sent successfully to:', user.phoneNumber);

        // Send follow-up message to build health profile
        // const buildProfileMessage = getTranslation('registration.buildProfile', user.language, {
        //   name: user.name
        // });
        
        // const userWelcomeMessage = getTranslation('registration.userWelcome', user.language, {
        //     name: user.name
        //   });
        // Add a small delay between messages
        // setTimeout(async () => {
        //   try {
        //     // await sendWhatsAppMessage(user.phoneNumber, buildProfileMessage);
        //     await sendWhatsAppMessage(user.phoneNumber, userWelcomeMessage);
        //     console.log('✅ Build profile message sent successfully to:', user.phoneNumber);
        //   } catch (error) {
        //     console.error('❌ Error sending build profile message:', error);
        //   }
        // }, 2000); // 2 second delay

        // const menuMessage = getTranslation('registration.menuMessage', user.language,{});

        // setTimeout(async () => {
        //   try {
        //     // await sendWhatsAppMessage(user.phoneNumber, buildProfileMessage);
        //     await sendWhatsAppMessage(user.phoneNumber, menuMessage);
        //   } catch (error) {
        //     console.error('❌ Error sending build profile message:', error);
        //   }
        // }, 5000);

      } catch (error) {
        console.error('❌ Error sending welcome message:', error);
      }
    }
  } catch (error) {
    console.error('Error handling subscription created:', error);
    throw error; // Re-throw the error to be handled by the webhook handler
  }
}

const handleSubscriptionUpdated = async (subscription) => {
  try {
    const customer = await stripe.customers.retrieve(subscription.customer);
    const user = await User.findOne({ email: customer.email });

    if (user) {
      user.subscription = {
        status: subscription.status === 'active' ? 'active' : 'inactive',
        startDate: new Date(subscription.current_period_start * 1000),
        endDate: new Date(subscription.current_period_end * 1000),
        plan: subscription.items.data[0].price.nickname || 'basic',
        paymentMethod: 'stripe',
        lastPaymentDate: new Date(),
        nextBillingDate: new Date(subscription.current_period_end * 1000)
      };
      user.isSubscribed = subscription.status === 'active';
      await user.save();
    }
  } catch (error) {
    console.error('Error handling subscription updated:', error);
  }
};

const handleSubscriptionDeleted = async (subscription) => {
  try {
    const customer = await stripe.customers.retrieve(subscription.customer);
    const user = await User.findOne({ email: customer.email });

    if (user) {
      user.isSubscribed = false;
      user.subscription = {
        status: 'cancelled',
        startDate: user.subscription.startDate,
        endDate: new Date(subscription.canceled_at * 1000),
        plan: user.subscription.plan,
        paymentMethod: 'stripe',
        lastPaymentDate: user.subscription.lastPaymentDate,
        nextBillingDate: null
      };
      await user.save();
    }
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
  }
};

const handleInvoicePaid = async (invoice) => {
  try {
    const customer = await stripe.customers.retrieve(invoice.customer);
    const user = await User.findOne({ email: customer.email });

    if (user) {
      user.subscription.lastPaymentDate = new Date();
      await user.save();
    }
  } catch (error) {
    console.error('Error handling invoice paid:', error);
  }
};

const handleInvoicePaymentFailed = async (invoice) => {
  try {
    const customer = await stripe.customers.retrieve(invoice.customer);
    const user = await User.findOne({ email: customer.email });

    if (user) {
      // You might want to notify the user about the failed payment
      console.log(`Payment failed for user ${user.email}`);
    }
  } catch (error) {
    console.error('Error handling invoice payment failed:', error);
  }
};

const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  console.log(event, 'event');
  console.log(event.type, 'event.type');
  console.log(event.data, 'event.data');
  console.log(event.data.object, 'event.data.object');
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      case 'invoice.paid':
        await handleInvoicePaid(event.data.object);
        break;
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const handleCheckoutSessionCompleted = async (sessionPayload) => {
  try {
    // 🔁 Fetch the full session object to get custom_fields
    const session = await stripe.checkout.sessions.retrieve(sessionPayload.id, {
      expand: ['customer']
    });

    // Use the expanded customer object directly
    const customer = session.customer;


    // Extract custom fields from the session
    const getCustomFieldValue = (key) => {
      const field = session.custom_fields?.find(f => f.key === key);
      if (!field) return null;
      if (field.text) return field.text.value;
      if (field.dropdown) return field.dropdown.value;
      if (field.numeric) return field.numeric.value;
      return null;
    };

    const name = getCustomFieldValue('name') || customer.name || 'User';
    const email = customer.email || session.customer_email || null;
    const phoneNumber = customer.phone || null;
    const language = (customer.preferred_locales?.[0] || 'en').slice(0, 2);

    // Determine timezone: metadata > phone > default UTC
    let timezoneInfo;
    if (customer.metadata?.timezone) {
      timezoneInfo = getTimezoneInfo(customer.metadata.timezone);
    } else if (phoneNumber) {
      const inferred = detectTimezoneFromPhone(phoneNumber);
      timezoneInfo = getTimezoneInfo(inferred || 'UTC');
    } else {
      timezoneInfo = getTimezoneInfo('UTC');
    }

    let timezone;
    if (customer.metadata?.timeZoneName) {
      timezone = {
        name : customer.metadata?.timeZoneName,
        offset : customer.metadata?.timeZoneOffset ?? 0,
        dstOffset : customer.metadata?.timeZoneDstOffset ?? 0
      }
    }

    // Try finding user by email or phone
    let user = null;
    if (email) {
      user = await User.findOne({ email });
    }
    if (!user && phoneNumber) {
      user = await User.findOne({ phoneNumber });
    }
    console.log("\n\n\n timezone complete", timezone, "\n\n\n")

    if (!user) {
      user = new User({
        name,
        email,
        phoneNumber,
        language,
        timezone: timezone || timezoneInfo,
        // Required fields with default values
        age: 0,
        gender: '',
        height_cm: 0,
        weight_kg: 0,
        isSubscribed: false, // will be updated by subscription.created
        subscription: {
          status: 'inactive',
          plan: 'basic'
        },
        registrationDate: new Date(),
        lastActivity: new Date(),
        engagementFrequency: 'daily',
        status: 'active',
        preferences: {
          notifications: true,
          personalization: true,
          dataSharing: false
        },
        metrics: {
          totalMessages: 0,
          lastMessageDate: null,
          averageResponseTime: 0
        }
      });

      try {
        await user.save();
        console.log('✅ New user created from checkout session:', phoneNumber || email);
      } catch (error) {
        if (error.code === 11000) {
          user = await User.findOne({ phoneNumber });
          console.warn('⚠️ Duplicate user caught, using existing user:', phoneNumber);
        } else {
          throw error;
        }
      }
    } else {
      // Update missing fields
      user.name = user.name || name;
      user.language = user.language || language;
      user.email = user.email || email;
      user.phoneNumber = user.phoneNumber || phoneNumber;
      await user.save();
      console.log('✅ Existing user updated from checkout session:', phoneNumber || email);
    }
  } catch (error) {
    console.error('❌ Error in handleCheckoutSessionCompleted:', error);
    throw error;
  }
};

module.exports = {
  handleWebhook
}; 