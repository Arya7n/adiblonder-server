const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const supportedLocales = ['ar', 'bg', 'cs', 'da', 'de', 'el', 'en', 'en-GB', 'es', 'es-419',
  'et', 'fi', 'fil', 'fr', 'fr-CA', 'he', 'hr', 'hu', 'id', 'it', 'ja', 'ko',
  'lt', 'lv', 'ms', 'mt', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk',
  'sl', 'sv', 'th', 'tr', 'vi', 'zh', 'zh-HK', 'zh-TW'
];

const PRICE_IDS = {
  "yearly": "price_1RbJQT2f0FOlPCRevMvsAZT4",
  "halfyearly": "price_1RbJP72f0FOlPCRe9XQpML0e",
  "monthly": "price_1RZ3w32f0FOlPCReUGLOqlQ7"
};

const getValidLocale = (inputLanguage) => {
  const defaultLocale = 'en';
  return supportedLocales.includes(inputLanguage) ? inputLanguage : defaultLocale;
};

// Controller to create a Stripe checkout session
const createCheckoutSession = async (req, res) => {
  try {
    const { phone, name, language, subscriptionType, timeZone = null } = req.body;
    
    if (!phone || !name) {
      return res.status(400).json({ error: 'Phone number and name are required' });
    }
    
    if (!subscriptionType || !Object.keys(PRICE_IDS).includes(subscriptionType)) {
      return res.status(400).json({ 
        error: `Invalid subscription type. Must be one of: ${Object.keys(PRICE_IDS).join(', ')}` 
      });
    }

    if (!language) {
      language = 'en';
    }
    const localeLanguage = getValidLocale(language);
    // Format phone number to ensure it has '+' prefix
    const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;

    // Create a Stripe Customer
    const customer = await stripe.customers.create({
      name,
      phone: formattedPhone,
      metadata: {
        phoneNumber: formattedPhone,
        language: localeLanguage,
        subscriptionType,
        timeZoneName : timeZone?.name ?? 'UTC',
        timeZoneOffset : timeZone?.offset ?? 0,
        timeZoneDstOffset : timeZone?.dstOffset ?? 0,
      }
    });
    const successUrl = `${process.env.SUBSCRIPTION_URL}?payment=success&name=${name}&phone=${formattedPhone}&language=${localeLanguage}&subscriptionType=${subscriptionType}`;
    const cancelUrl = `${process.env.SUBSCRIPTION_URL}?payment=failed&name=${name}&phone=${formattedPhone}&language=${localeLanguage}&subscriptionType=${subscriptionType}`;

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      locale: localeLanguage,
      billing_address_collection: 'auto',
      allow_promotion_codes: true,
      customer: customer.id,
      phone_number_collection: { enabled: true }, // Phone field still shown
      customer_update: {
        address: 'auto',
        name: 'auto'
      },
      line_items: [
        {
          price: PRICE_IDS[subscriptionType],
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    res.json({
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
};

module.exports = { createCheckoutSession }; 