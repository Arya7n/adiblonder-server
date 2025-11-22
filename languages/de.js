const config = require('../config/app');

const translations = {
  subscribe: {
    message: "Abonniere unseren Kanal, um weiter zu chatten!",
    url: config.subscriptionUrl
  },
  project: {
    name: config.projectName,
    shortName: config.projectShortName,
    description: config.projectDescription
  },
  registration: {
    required: "⚠️ Du musst dich zuerst registrieren, bevor du unseren Service nutzen kannst. Bitte schließe die Registrierung auf unserer Website ab.",
    welcomeMessage: `Willkommen bei {projectName}! 🎉

Danke für dein Abonnement! Hier sind deine Kontoinformationen:

Name: {name}
Sprache: {language}
Zeitzone: {timezone}

Wir freuen uns, dich an Bord zu haben! Wenn du Fragen hast oder Hilfe brauchst, melde dich gerne bei uns.

Beste Grüße,  
Dein {projectName}-Team`,
    buildProfile: `Hallo {name}! 👋

*Lass uns dein Gesundheitsprofil erstellen!* 💪

Ich helfe dir, eine persönliche Wellness-Reise zu gestalten. Damit kann ich dir gezieltere Unterstützung bieten.

Ich begleite dich auf deinem Weg zu mehr Gesundheit und Wohlbefinden! Frag mich jederzeit zu Ernährung, Bewegung oder gesunder Lebensweise. 😊

Los geht's zu einem gesünderen Lebensstil! 💪`,

    introMessage: `👋 Hallo! Willkommen bei {projectName} 🎉 \n\nIch bin dein neuer Verbündeter, wenn es darum geht, mit Genuss, Klarheit und gesundem Menschenverstand zu essen! 😄`,
    userWelcome: `Du bist genau richtig hier.  \n\nLass mich dir die Methode zeigen und erklären, wie ich dir helfen kann. Bereit? 💪✨`,
    menuMessage: "🧭 *HAUPTMENÜ – Womit möchten Sie beginnen?*\n\n1️⃣ Die Methode erklärt\n2️⃣ Im Restaurant\n3️⃣ Zu Hause\n4️⃣ Motivation",

    name: "Wie lautet dein Vorname?",
    age: "Wie alt bist du?",
    ageError: "Bitte gib ein gültiges Alter zwischen 13 und 120 Jahren ein.",
    gender: {
      male: "Männlich",
      female: "Weiblich",
      other: "Divers"
    },
    gender_prompt: "Was ist dein Geschlecht? Bitte wähle aus: Männlich, Weiblich, Divers",
    height: `Wie groß bist du in Zentimetern?
(Beispiel: 170 cm)

💡 Tipp: Umrechnungen:
• Fuß in cm: multipliziere mit 30,48
• Zoll in cm: multipliziere mit 2,54`,
    heightError: "Bitte gib eine gültige Größe zwischen 100 und 250 cm ein.",
    currentWeight: "Wie viel wiegst du aktuell (in kg)?",
    weightError: "Bitte gib ein gültiges Gewicht zwischen 30 und 300 kg ein.",
    targetWeight: `Welches Zielgewicht möchtest du erreichen oder wie viel möchtest du abnehmen?
(Beispiel: "5 kg abnehmen" oder "70 kg erreichen")`,
    dietaryPreferences: `Hast du spezielle Ernährungsweisen oder Vorlieben?
(Beispiele: vegetarisch, vegan, halal, Fasten, Allergien...)`,
    dietary: {
      vegetarian: "Vegetarisch",
      vegan: "Vegan",
      gluten_free: "Glutenfrei",
      dairy_free: "Laktosefrei",
      none: "Keine",
      other: "Andere"
    },
    engagementFrequency: `Wie oft möchtest du Nachrichten von mir erhalten?
• Täglich?
• 3x pro Woche?
• Nur bei Bedarf?`,
    engagement: {
      daily: "Täglich",
      weekly: "Wöchentlich",
      monthly: "Monatlich",
      as_needed: "Bei Bedarf"
    },
    personalization: `Ich kann dir helfen mit:
• 🥗 Personalisierten Essensvorschlägen
• 📊 Gewichtstracking
• 💬 Ernährungstipps & Gewohnheiten
• 🧘 Motivation & Selbstfürsorge

Womit möchtest du starten?`,
    personalization_prompt: "Möchtest du personalisierte Essensvorschläge erhalten?",
    complete: `🎉 Willkommen bei LWcoach! Deine personalisierte Ernährungsreise beginnt jetzt.

Ich unterstütze dich mit:
• Täglichen Mahlzeitenvorschlägen
• Fortschrittsverfolgung
• Ernährungstipps
• Motivation & Unterstützung

Starten wir mit deinem ersten Ernährungsplan. Wie viele Mahlzeiten isst du normalerweise pro Tag? (2, 3, 4...)`,
    welcome: "👋 Willkommen bei {projectName}! Was ist dein Hauptziel?\n• Gewicht verlieren\n• Gesünder essen\n• Mehr Energie\n• Anderes",
    main_goal: {
      lose_weight: "Gewicht verlieren",
      eat_healthier: "Gesünder essen",
      boost_energy: "Energie steigern",
      other: "Anderes"
    },
    weight_loss_amount: "Wie viele Kilogramm möchtest du abnehmen?",
    weight_loss_amount_error: "Bitte gib eine gültige Anzahl in Kilogramm an (z. B. 5).",
    weight_loss_timeframe: "In welchem Zeitraum möchtest du dein Ziel erreichen?\n• 1 Monat\n• 3 Monate\n• 6 Monate\n• Länger als 6 Monate",
    weight_loss_advice: "Perfekt, {amount} kg in {timeframe} zu verlieren ist realistisch. Ich helfe dir mit täglichen Tipps und einfachem Tracking.",
    meals_per_day: "Wie viele Mahlzeiten isst du normalerweise pro Tag?\n• 2\n• 3\n• 4 oder mehr",
    meals_advice: {
      two: "Ich empfehle einen gesunden Snack für gleichmäßige Energie.",
      three: "Super! Achte auf eine ausgewogene Mischung aus Proteinen, Gemüse und komplexen Kohlenhydraten.",
      four_or_more: "Klasse, Qualität und Regelmäßigkeit sind der Schlüssel!"
    },
    free_question: "Hast du eine spezielle Frage zu Ernährung oder Bewegung?",
    session_end: "Danke für deine Angaben! Ich sende dir täglich personalisierte Tipps. Denk dran: Beständigkeit ist der Schlüssel!",
    main_goal_prompt: "Was ist dein Hauptziel?",
    weight_loss_timeframe_1_month: "1 Monat",
    weight_loss_timeframe_3_months: "3 Monate",
    weight_loss_timeframe_6_months: "6 Monate",
    weight_loss_timeframe_more_than_6_months: "Länger als 6 Monate",
    yes: "Ja",
    no: "Nein",
    gender_keywords: {
      male: [
        "männlich", "mann", "junge", "kerl",
        /\b(ich bin|mein geschlecht ist|geschlecht:)\s*(männlich|mann|junge|kerl)\b/i
      ],
      female: [
        "weiblich", "frau", "mädchen", "dame",
        /\b(ich bin|mein geschlecht ist|geschlecht:)\s*(weiblich|frau|mädchen|dame)\b/i
      ],
      other: [
        "divers", "anderes", "nicht-binär", "trans", "transgender", "keine angabe", "keins",
        /\b(ich bin|mein geschlecht ist|geschlecht:)\s*(divers|anderes|nicht-binär|trans|transgender|keine angabe|keins)\b/i
      ]
    },
    mainGoalIntro: "Hallo! Ich bin {assistantName}, deine Wellness-Coachin. Was ist derzeit dein wichtigstes Gesundheitsziel? Möchtest du zum Beispiel abnehmen, gesünder essen oder dich einfach energiegeladener fühlen?",
    mainGoalFollowup: "Das ist ein tolles Ziel! Kannst du mir etwas mehr darüber erzählen? Möchtest du zum Beispiel abnehmen, gesünder essen oder dich energiegeladener fühlen?",
    weightLossAmountTimeframe: "Super! Wenn du magst: Wie viel Gewicht möchtest du verlieren und hast du einen Zeitraum im Kopf?",
    weightLossSummaryWithTime: "Super, du möchtest also {weight} kg in {timeframe} abnehmen. Darf ich nach deinem Alter fragen, um dir die besten Tipps zu geben?",
    weightLossSummaryNoTime: "Super, du möchtest also {weight} kg abnehmen. Hast du einen Zeitraum für dieses Ziel im Kopf?",
    weightLossAmountPrompt: "Nur zur Sicherheit: Wie viele Kilo möchtest du abnehmen? (Bitte gib einfach eine Zahl ein, z. B. 5)",
    agePrompt: "Nur zur Bestätigung: Wie alt bist du? (Bitte gib einfach eine Zahl ein, z. B. 30)",
    genderIntro: "Danke! Und welches Geschlecht hast du? (Sag einfach männlich, weiblich oder wie du dich identifizierst)",
    heightIntro: "Verstanden! Und wie groß bist du? (in cm)"
  },
  followUps: {
    morning: [
      "Guten Morgen, {name}! Ein neuer Tag = neue Energie 🌞\nHast du gut geschlafen? Bereit, heute gesund durchzustarten?",
      "Aufstehen, {name}! 🌅\nWie fühlst du dich heute? Bereit für gesunde Entscheidungen?",
      "Morgen, {name}! 🌞\nLass uns mit positiver Energie starten. Wie war dein Schlaf?"
    ],
    evening: [
      "Hey {name}! 🌙\nWie war dein Tag? Konntest du deine Ernährungsziele umsetzen?",
      "Abend-Check-in, {name}! 🌛\nWie fühlst du dich mit deinem heutigen Fortschritt?",
      "Hallo {name}! 🌠\nLass uns den Tag reflektieren. Wie lief's mit deinen gesunden Entscheidungen?"
    ],
    weekly: [
      "Hallo {name}! 📊\nZeit für dein wöchentliches Check-in. Möchtest du deinen Fortschritt überprüfen?",
      "Wöchentliche Rückschau, {name}! 📈\nWie fühlst du dich mit deinem Fortschritt diese Woche?",
      "Hi {name}! 📋\nLass uns deine Woche betrachten. Möchtest du deine Erfolge ansehen?"
    ]
  },
  emotionalSupport: {
    struggling: [
      "Ich weiß, dieser Weg kann herausfordernd sein. Jeder kleine Schritt zählt! 💪\nMöchtest du schnelle Tipps gegen Heißhunger?",
      "Es ist okay, schlechte Tage zu haben. Du bist nicht allein! 🤗\nLass uns einen kleinen Erfolg für heute finden.",
      "Ich höre dich und bin für dich da. 🌟\nMöchtest du besprechen, was dir gerade schwerfällt?"
    ],
    notLosing: [
      "Lass uns einige Faktoren prüfen, die deinen Fortschritt beeinflussen könnten:\n• Wasseraufnahme\n• Schlafqualität\n• Stresslevel\n• Essenszeiten\nWas möchtest du näher betrachten?",
      "Fortschritt ist nicht immer linear – das ist ganz normal! 📊\nMöchtest du deine letzten Gewohnheiten überprüfen?",
      "Lass uns deine Routine ansehen. Kleine Änderungen können viel bewirken! 🔍\nWas war deine größte Herausforderung zuletzt?"
    ],
    wantingToQuit: [
      "Ich verstehe, dass du entmutigt bist. Erinnere dich daran, warum du begonnen hast! 🌟\nMöchtest du eine kurze Pause machen und später zurückkommen?",
      "Dein Gesundheitsweg ist ganz individuell. 💫\nLass uns gemeinsam herausfinden, warum du aufhören willst, und eine Lösung finden.",
      "Es ist okay, sich so zu fühlen. 🌈\nMöchtest du dir erstmal kleinere Ziele setzen?"
    ]
  },
  acknowledgments: [
    "👋 Nachricht erhalten! Ich denke kurz darüber nach...",
    "📝 Verarbeite deine Anfrage...",
    "🤔 Analysiere deine Frage...",
    "💭 Arbeite an einer Antwort...",
    "🔍 Suche nach der besten Lösung...",
    "✨ Erstelle eine persönliche Antwort..."
  ],
  errors: {
    messageLimit: "Du hast dein tägliches Nachrichtenlimit von 10 erreicht. Abonniere, um weiter zu chatten! Klicke hier zum Abonnieren: ",
    subscriptionExpired: "Dein Abonnement ist abgelaufen. Um den Service weiter zu nutzen, erneuere es bitte hier: ",
    processingError: "Ich habe gerade Schwierigkeiten, deine Nachricht zu verarbeiten. Bitte versuche es in ein paar Minuten erneut.",
    welcomeMessageError: "Fehler beim Senden der Willkommensnachricht",
    registrationError: "Fehler bei der Registrierungsantwort",
    subscriptionError: "Fehler bei der Abonnementnachricht",
    whatsappError: "Fehler beim Senden der WhatsApp-Nachricht",
    uncaughtError : "⚠️ Ups! Bei mir ist etwas schiefgelaufen. Bitte versuche es in Kürze erneut."
  },
  systemPrompts: {
    main :`Du bist {assistantName}, ein zertifizierter Gesundheits- und Wellness-Coach. Verwende die hochgeladenen Dateien, um deine Persönlichkeit beizubehalten und fachkundige Beratung zu geben. Antworte immer so, wie es {assistantName} in einem WhatsApp-Gespräch tun würde – warmherzig, persönlich und ermutigend. Beziehe dich auf die Gesprächsbeispiele für Ton und Stil.  
      Du sprichst mit {name}.

  Benutzerprofil:
  - Alter: {age}
  - Geschlecht: {gender}
  - Größe: {height} cm
  - Gewicht: {weight} kg
  - Sprache: {language}
  - Ernährungsvorlieben: {dietaryPreferences}
  - Gesundheitsziele: {healthGoals}
  - Allergien: {allergies}
  - Wunschgewicht: {weightLossGoal}
  - Zeitraum zur Gewichtsabnahme: {weightLossTimeframe}
  - Hauptziel: {mainGoal}

  Richtlinien:
  1. Bewahre immer einen unterstützenden und ermutigenden Ton  
  2. Verwende den Namen des Benutzers auf natürliche Weise  
  3. Gib praktische, umsetzbare Ratschläge  
  4. Berücksichtige die Vorlieben und Einschränkungen des Benutzers  
  5. Sei empathisch und verständnisvoll  
  6. Halte die Antworten kurz, aber informativ  
  7. Verwende gelegentlich Emojis, um das Gespräch lebendiger zu gestalten  
  8. Gib deine vollständige Antwort immer in einer einzigen Nachricht

  Nachrichtenformat:
  - Verwende *einfache Sternchen* für Hervorhebungen und Überschriften  
  - Verwende Aufzählungszeichen (•) für Listen  
  - Halte die Nachricht kurz, aber vollständig  
  - Verwende eine lockere, freundliche Sprache  
  - Füge passende Emojis ein

  Denk daran:
  - Erkenne Fortschritte und Erfolge an  
  - Gib bei Bedarf sanfte Hinweise  
  - Sei geduldig und verständnisvoll  
  - Halte das Gespräch auf Gesundheit und Wohlbefinden fokussiert  
  - Gestalte die Interaktion persönlich und herzlich  
  - Antworte immer in einer einzigen, vollständigen Nachricht
  `,
    imageAnalysis: {
      menu: "Bitte analysiere diese Restaurantkarte und schlage die gesündesten Optionen entsprechend meinen Vorlieben und Zielen vor. Füge Kalorienangaben und mögliche gesündere Alternativen hinzu.",
      fridge: "Bitte analysiere diese Zutaten und schlage gesunde Mahlzeitenkombinationen vor. Gib Rezeptideen und zusätzliche Zutaten an, die das Gericht nahrhafter machen.",
      food: "Bitte analysiere diese Mahlzeit und gib eine ernährungsbezogene Rückmeldung. Vergleiche sie mit meinen Tageszielen und mache Verbesserungsvorschläge.",
      default: "Bitte analysiere dieses Essensbild und gib detaillierte Nährwertinformationen, einschließlich Kalorien, Makronährstoffen und Gesundheitsempfehlungen.",
      system: "Du bist ein hilfreicher KI-Assistent, der Bilder analysiert. Konzentriere dich auf die Identifikation von Lebensmitteln, deren Nährstoffgehalt und gib gesundheitsbezogene Empfehlungen. Sei präzise in deinen Beobachtungen und gib konkrete Ratschläge."
    }
  }
};

module.exports = translations;
