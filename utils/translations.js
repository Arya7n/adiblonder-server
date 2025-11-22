const translations = {
  en: {
    errors: {
      missingRequiredFields: 'Phone number and name are required',
      userAlreadyExists: 'User with this phone number already exists',
      userNotFound: 'User not found',
      invalidAge: 'Age must be between 13 and 120',
      invalidGender: 'Gender must be male, female, or other',
      invalidHeight: 'Height must be between 100 and 250 cm',
      invalidWeight: 'Weight must be between 30 and 300 kg',
      invalidTargetWeight: 'Target weight must be between 30 and 300 kg',
      invalidDietaryPreferences: 'Invalid dietary preferences',
      serverError: 'Internal server error'
    },
    success: {
      userRegistered: 'User registered successfully',
      profileUpdated: 'Profile updated successfully'
    },
    subscribe: {
      message: 'Subscribe to our channel to get started with your wellness journey!'
    },
    registration: {
      welcomeMessage: `Welcome to {projectName}! 🎉

Thank you for subscribing! Here's your account information:

Name: {name}
Language: {language}
Timezone: {timezone}

We're excited to have you on board! If you have any questions or need assistance, please don't hesitate to reach out.

Best regards,
The {projectName} Team`
    }
  },
  es: {
    errors: {
      missingRequiredFields: 'Se requieren número de teléfono y nombre',
      userAlreadyExists: 'Ya existe un usuario con este número de teléfono',
      userNotFound: 'Usuario no encontrado',
      invalidAge: 'La edad debe estar entre 13 y 120 años',
      invalidGender: 'El género debe ser masculino, femenino u otro',
      invalidHeight: 'La altura debe estar entre 100 y 250 cm',
      invalidWeight: 'El peso debe estar entre 30 y 300 kg',
      invalidTargetWeight: 'El peso objetivo debe estar entre 30 y 300 kg',
      invalidDietaryPreferences: 'Preferencias dietéticas no válidas',
      serverError: 'Error interno del servidor'
    },
    success: {
      userRegistered: 'Usuario registrado exitosamente',
      profileUpdated: 'Perfil actualizado exitosamente'
    },
    subscribe: {
      message: '¡Suscríbete a nuestro canal para comenzar tu viaje de bienestar!'
    },
    registration: {
      welcomeMessage: `¡Bienvenido a {projectName}! 🎉

¡Gracias por suscribirte! Aquí está la información de tu cuenta:

Nombre: {name}
Idioma: {language}
Zona horaria: {timezone}

¡Estamos emocionados de tenerte con nosotros! Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos.

Saludos cordiales,
El equipo de {projectName}`
    }
  },
  hi: {
    errors: {
      missingRequiredFields: 'फोन नंबर और नाम आवश्यक हैं',
      userAlreadyExists: 'इस फोन नंबर के साथ उपयोगकर्ता पहले से मौजूद है',
      userNotFound: 'उपयोगकर्ता नहीं मिला',
      invalidAge: 'उम्र 13 से 120 के बीच होनी चाहिए',
      invalidGender: 'लिंग पुरुष, महिला या अन्य होना चाहिए',
      invalidHeight: 'ऊंचाई 100 से 250 सेमी के बीच होनी चाहिए',
      invalidWeight: 'वजन 30 से 300 किलोग्राम के बीच होना चाहिए',
      invalidTargetWeight: 'लक्ष्य वजन 30 से 300 किलोग्राम के बीच होना चाहिए',
      invalidDietaryPreferences: 'अमान्य आहार प्राथमिकताएं',
      serverError: 'आंतरिक सर्वर त्रुटि'
    },
    success: {
      userRegistered: 'उपयोगकर्ता सफलतापूर्वक पंजीकृत',
      profileUpdated: 'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई'
    },
    subscribe: {
      message: 'अपनी कल्याण यात्रा शुरू करने के लिए हमारे चैनल की सदस्यता लें!'
    },
    registration: {
      welcomeMessage: `{projectName} में आपका स्वागत है! 🎉

सदस्यता लेने के लिए धन्यवाद! यहां आपकी खाता जानकारी है:

नाम: {name}
भाषा: {language}
समय क्षेत्र: {timezone}

आपको हमारे साथ जोड़ने के लिए हम उत्साहित हैं! यदि आपके कोई प्रश्न हैं या सहायता की आवश्यकता है, तो कृपया संपर्क करने में संकोच न करें।

सादर,
{projectName} टीम`
    }
  },
  // French Translations
  fr: {
    errors: {
      missingRequiredFields: 'Le numéro de téléphone et le nom sont requis',
      userAlreadyExists: 'Un utilisateur avec ce numéro de téléphone existe déjà',
      userNotFound: "Utilisateur non trouvé",
      invalidAge: "L'âge doit être compris entre 13 et 120 ans",
      invalidGender: "Le genre doit être masculin, féminin ou autre",
      invalidHeight: "La taille doit être comprise entre 100 et 250 cm",
      invalidWeight: "Le poids doit être compris entre 30 et 300 kg",
      invalidTargetWeight: "Le poids cible doit être compris entre 30 et 300 kg",
      invalidDietaryPreferences: "Préférences alimentaires non valides",
      serverError: "Erreur interne du serveur"
    },
    success: {
      userRegistered: "Utilisateur enregistré avec succès",
      profileUpdated: "Profil mis à jour avec succès"
    },
    subscribe: {
      message: "Abonnez-vous à notre chaîne pour commencer votre parcours bien-être !"
    },
    registration: {
      welcomeMessage: `Bienvenue sur {projectName} ! 🎉

Merci de vous être abonné ! Voici les informations de votre compte :

Nom : {name}
Langue : {language}
Fuseau horaire : {timezone}

Nous sommes ravis de vous avoir parmi nous ! Si vous avez des questions ou besoin d'aide, n'hésitez pas à nous contacter.

Cordialement,
L'équipe {projectName}`
    }
  },

  // German Translations
  de: {
    errors: {
      missingRequiredFields: 'Telefonnummer und Name sind erforderlich',
      userAlreadyExists: 'Ein Benutzer mit dieser Telefonnummer existiert bereits',
      userNotFound: "Benutzer nicht gefunden",
      invalidAge: "Das Alter muss zwischen 13 und 120 Jahren liegen",
      invalidGender: "Das Geschlecht muss männlich, weiblich oder andere sein",
      invalidHeight: "Die Körpergröße muss zwischen 100 und 250 cm liegen",
      invalidWeight: "Das Gewicht muss zwischen 30 und 300 kg liegen",
      invalidTargetWeight: "Das Zielgewicht muss zwischen 30 und 300 kg liegen",
      invalidDietaryPreferences: "Ungültige Ernährungspräferenzen",
      serverError: "Interner Serverfehler"
    },
    success: {
      userRegistered: "Benutzer erfolgreich registriert",
      profileUpdated: "Profil erfolgreich aktualisiert"
    },
    subscribe: {
      message: "Abonniere unseren Kanal, um deine Wellness-Reise zu beginnen!"
    },
    registration: {
      welcomeMessage: `Willkommen bei {projectName}! 🎉

Vielen Dank für dein Abonnement! Hier sind deine Kontoinformationen:

Name: {name}
Sprache: {language}
Zeitzone: {timezone}

Wir freuen uns, dich bei uns zu haben! Wenn du Fragen hast oder Hilfe benötigst, zögere bitte nicht, uns zu kontaktieren.

Mit freundlichen Grüßen,
Das {projectName}-Team`
    }
  },
  // Italian Translations
  it: {
    errors: {
      missingRequiredFields: 'Numero di telefono e nome sono obbligatori',
      userAlreadyExists: 'Esiste già un utente con questo numero di telefono',
      userNotFound: 'Utente non trovato',
      invalidAge: "L'età deve essere compresa tra 13 e 120 anni",
      invalidGender: 'Il genere deve essere maschio, femmina o altro',
      invalidHeight: "L'altezza deve essere compresa tra 100 e 250 cm",
      invalidWeight: 'Il peso deve essere compreso tra 30 e 300 kg',
      invalidTargetWeight: 'Il peso obiettivo deve essere compreso tra 30 e 300 kg',
      invalidDietaryPreferences: 'Preferenze alimentari non valide',
      serverError: 'Errore interno del server'
    },
    success: {
      userRegistered: 'Utente registrato con successo',
      profileUpdated: 'Profilo aggiornato con successo'
    },
    subscribe: {
      message: 'Iscriviti al nostro canale per iniziare il tuo percorso di benessere!'
    },
    registration: {
      welcomeMessage: `Benvenuto su {projectName}! 🎉

Grazie per esserti iscritto! Ecco le informazioni del tuo account:

Nome: {name}
Lingua: {language}
Fuso orario: {timezone}

Siamo entusiasti di averti con noi! Se hai domande o hai bisogno di assistenza, non esitare a contattarci.

Cordiali saluti,  
Il team di {projectName}`
    }
  },
  he: {
    errors: {
      missingRequiredFields: 'מספר טלפון ושם הם שדות חובה',
      userAlreadyExists: 'משתמש עם מספר הטלפון הזה כבר קיים',
      userNotFound: 'משתמש לא נמצא',
      invalidAge: 'גיל חייב להיות בין 13 ל-120',
      invalidGender: 'מין חייב להיות זכר, נקבה או אחר',
      invalidHeight: 'גובה חייב להיות בין 100 ל-250 ס"מ',
      invalidWeight: 'משקל חייב להיות בין 30 ל-300 ק"ג',
      invalidTargetWeight: 'משקל מטרה חייב להיות בין 30 ל-300 ק"ג',
      invalidDietaryPreferences: 'העדפות תזונה לא תקינות',
      serverError: 'שגיאת שרת פנימית'
    },
    success: {
      userRegistered: 'משתמש נרשם בהצלחה',
      profileUpdated: 'פרופיל עודכן בהצלחה'
    },
    subscribe: {
      message: 'הירשם לערוץ שלנו כדי להתחיל את מסע הרווחה שלך!'
    },
    registration: {
      welcomeMessage: `ברוכים הבאים ל-{projectName}! 🎉

תודה שנרשמת! הנה פרטי החשבון שלך:

שם: {name}
שפה: {language}
אזור זמן: {timezone}

אנחנו נרגשים שהצטרפת אלינו! אם יש לך שאלות או שאתה צריך עזרה, אל תהסס לפנות אלינו.

בברכה,
צוות {projectName}`
    }
  }
};

const getTranslation = (key, language = 'en', params = {}) => {
  try {
    // Split the key by dots to access nested properties
    const keys = key.split('.');
    let translation = translations[language] || translations['en'];

    // Navigate through the nested properties
    for (const k of keys) {
      translation = translation[k];
      if (!translation) {
        console.warn(`Translation missing for key: ${key} in language: ${language}`);
        return key;
      }
    }

    // Replace parameters in the translation if any
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(param => {
        translation = translation.replaceAll(`{${param}}`, params[param]);
      });
    }

    return translation;
  } catch (error) {
    console.error('Translation error:', error);
    return key;
  }
};

module.exports = {
  getTranslation,
  translations
}; 