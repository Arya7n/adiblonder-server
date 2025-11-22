const config = require('../config/app');

const translations = {
  subscribe: {
    message: "Abonne-toi à notre chaîne pour continuer à chatter !",
    url: config.subscriptionUrl
  },

  project: {
    name: config.projectName,
    shortName: config.projectShortName,
    description: config.projectDescription
  },

  registration: {
    required: "⚠️ Vous devez vous inscrire avant d'utiliser notre service. Veuillez compléter le processus d'inscription sur notre site web.",
    welcomeMessage: `Bienvenue sur {projectName} ! 🎉

Merci pour votre abonnement ! Voici vos informations de compte :

Nom : {name}
Langue : {language}
Fuseau horaire : {timezone}

Nous sommes ravis de vous compter parmi nous ! Si vous avez des questions ou besoin d'aide, n'hésitez pas à nous contacter.

Cordialement,
L'équipe {projectName}`,
    buildProfile: `Bonjour {name} ! 👋

*Construissons ensemble votre profil santé !* 💪

Je vais vous aider à créer un parcours de bien‑être personnalisé. Cela me permettra de vous proposer des conseils plus précis et efficaces.

Je suis là pour vous accompagner vers vos objectifs santé : nutrition, sport, bien‑être. 😊

En route vers un mode de vie plus sain ! 💪`,

    introMessage: `👋 Salut ! Bienvenue sur {projectName} 🎉 \n\nJe suis ton nouvel allié pour manger avec plaisir, clarté et bon sens ! 😄`,
    userWelcome: `Tu es au bon endroit.  \n\nLaisse-moi t’expliquer la méthode et te montrer comment je peux t’aider. Prêt(e) ? 💪✨`,
    menuMessage: "🧭 *MENU PRINCIPAL – Par quoi voulez-vous commencer ?*\n\n1️⃣ La Méthode Expliquée\n2️⃣ Au Restaurant\n3️⃣ À la Maison\n4️⃣ Motivation",

    name: "Quel est votre prénom ?",
    age: "Quel âge avez-vous ?",
    ageError: "Veuillez entrer un âge valide entre 13 et 120 ans.",
    gender: {
      male: "Homme",
      female: "Femme",
      other: "Autre"
    },
    gender_prompt: "Quel est votre genre ? Veuillez choisir parmi : Homme, Femme, Autre",
    gender_keywords: {
      male: [
        "homme", "masculin", "garçon",
        /\b(je suis|mon genre est|genre:)\s*(homme|masculin|garçon)\b/i
      ],
      female: [
        "femme", "féminin", "fille", "dame",
        /\b(je suis|mon genre est|genre:)\s*(femme|féminin|fille|dame)\b/i
      ],
      other: [
        "autre", "non binaire", "non-binaire", "trans", "transgenre", "préfère ne pas dire", "aucun",
        /\b(je suis|mon genre est|genre:)\s*(autre|non binaire|non-binaire|trans|transgenre|préfère ne pas dire|aucun)\b/i
      ]
    },
    height: `Quelle est votre taille en centimètres ?
(P. ex. : 170 cm)

💡 Astuce : vous pouvez convertir des pieds/pouces en cm :
• Pieds × 30,48
• Pouces × 2,54`,
    heightError: "Veuillez entrer une taille valide entre 100 et 250 cm.",
    currentWeight: "Quel est votre poids actuel en kg ?",
    weightError: "Veuillez entrer un poids valide entre 30 et 300 kg.",
    targetWeight: `Quel est votre poids cible ou combien souhaitez-vous perdre ?
(Exemple : "Perdre 5 kg" ou "Atteindre 70 kg")`,
    dietaryPreferences: `Avez-vous un régime spécifique ou des préférences alimentaires à signaler ?
(Exemples : végétarien, végan, halal, jeûne, allergies…)`,
    dietary: {
      vegetarian: "Végétarien",
      vegan: "Végan",
      gluten_free: "Sans gluten",
      dairy_free: "Sans produits laitiers",
      none: "Aucune",
      other: "Autre"
    },
    engagementFrequency: `À quelle fréquence souhaitez‑vous que je vous envoie des messages ?
• Quotidiennement ?
• 3x par semaine ?
• Seulement au besoin ?`,
    engagement: {
      daily: "Quotidien",
      weekly: "Hebdomadaire",
      monthly: "Mensuel",
      as_needed: "Au besoin"
    },
    personalization: `Je peux vous aider avec :
• 🥗 Suggestions de repas personnalisés  
• 📊 Suivi du poids  
• 💬 Conseils nutrition & habitudes  
• 🧘 Motivation & bien‑être

Par quoi souhaitez‑vous commencer ?`,
    personalization_prompt: "Souhaitez‑vous des suggestions de repas personnalisées ?",
    complete: `🎉 Bienvenue sur LWcoach ! Votre parcours nutrition personnalisé commence maintenant.

Je vous aide avec :
• Suggestions de repas quotidiens  
• Suivi de votre progression  
• Conseils nutritionnels  
• Motivation & soutien

Commençons par votre premier plan de repas ! Combien de repas prenez‑vous par jour ? (2, 3, 4…)`,
    welcome: "👋 Bienvenue sur {projectName} ! Pour démarrer, quel est votre objectif principal ?\n• Perdre du poids\n• Manger plus sainement\n• Booster l'énergie\n• Autre",
    main_goal: {
      lose_weight: "perdre du poids",
      eat_healthier: "manger plus sainement",
      boost_energy: "booster l'énergie",
      other: "autre"
    },
    weight_loss_amount: "Combien de kilogrammes souhaitez‑vous perdre ?",
    weight_loss_amount_error: "Veuillez entrer un nombre valide de kilogrammes (ex. 5).",
    weight_loss_timeframe: "Sur quel délai souhaitez‑vous atteindre cet objectif ?\n• 1 mois\n• 3 mois\n• 6 mois\n• Plus de 6 mois",
    weight_loss_advice: "Parfait, perdre {amount} kg en {timeframe} est un objectif réaliste. Je vous proposerai des conseils quotidiens et un suivi facilité.",
    meals_per_day: "Combien de repas prenez‑vous habituellement par jour ?\n• 2\n• 3\n• 4 ou plus",
    meals_advice: {
      two: "Je recommande d'ajouter un encas sain pour maintenir votre énergie.",
      three: "Super ! Essayez d'équilibrer avec protéines, légumes et glucides complexes.",
      four_or_more: "Excellent ! La qualité et la régularité sont la clé !"
    },
    free_question: "Avez‑vous une question spécifique sur la nutrition ou l'exercice ?",
    session_end: "Merci pour vos réponses ! Je vous enverrai des conseils personnalisés chaque jour. Rappel : la régularité est essentielle !",
    main_goal_prompt: "Quel est votre objectif principal ?",
    weight_loss_timeframe_1_month: "1 mois",
    weight_loss_timeframe_3_months: "3 mois",
    weight_loss_timeframe_6_months: "6 mois",
    weight_loss_timeframe_more_than_6_months: "Plus de 6 mois",
    weight_loss_timeframe_prompt: "Merci d'indiquer le délai souhaité (par exemple : 1 mois, 3 mois, 6 mois, Plus de 6 mois) :",
    yes: "Oui",
    no: "Non",
    currentWeightIntro: "Très bien ! Et quel est votre poids actuel en kilogrammes ? (Indiquez simplement un nombre, par exemple 70)",
    targetWeightIntro: "Très bien ! Et quel est votre poids cible en kilogrammes ? (Indiquez simplement un nombre, par exemple 65)",
    targetWeightError: "Pas de problème ! Si vous avez un poids cible en tête, n'hésitez pas à me le signaler. Sinon, nous pouvons travailler avec votre poids actuel.",
    dietaryPreferencesIntro: "Merci pour votre réponse ! Avez-vous des préférences alimentaires ou des restrictions à signaler ? (ex. végétarien, végan, halal, jeûne, allergies…)",
    completeMessage: "Merci ! C'est vraiment utile. Vous êtes maintenant prêt(e) à personnaliser votre expérience. Si vous souhaitez mettre à jour quelque chose, n'hésitez pas à me le signaler !",
    didntCatch: "Désolé, je n'ai pas compris. Pouvez-vous me dire un peu plus ?",
    mainGoalIntro: "Bonjour ! Je suis {assistantName}, votre coach bien-être. Quel est votre principal objectif santé en ce moment ? Par exemple, souhaitez-vous perdre du poids, manger plus sainement ou vous sentir plus énergique ?",
    mainGoalFollowup: "C'est un excellent objectif ! Pouvez-vous m'en dire un peu plus ? Par exemple, souhaitez-vous perdre du poids, manger plus sainement ou vous sentir plus énergique ?",
    weightLossAmountTimeframe: "Super ! Si cela ne vous dérange pas, combien de poids souhaitez-vous perdre et avez-vous un délai en tête ?",
    weightLossSummaryWithTime: "Parfait, donc vous souhaitez perdre {weight} kg en {timeframe}. Puis-je vous demander votre âge pour vous donner les meilleurs conseils ?",
    weightLossSummaryNoTime: "Parfait, donc vous souhaitez perdre {weight} kg. Avez-vous un délai en tête pour cet objectif ?",
    weightLossAmountPrompt: "Juste pour vérifier, combien de kilos souhaitez-vous perdre ? (Indiquez simplement un nombre, par exemple 5)",
    agePrompt: "Pour être sûr, quel âge avez-vous ? (Indiquez simplement un nombre, par exemple 30)",
    genderIntro: "Merci ! Et quel est votre genre ? (Vous pouvez simplement dire homme, femme, ou autre)",
    heightIntro: "Très bien ! Et quelle est votre taille en centimètres ? (en cm)",
    dietaryPreferencesIntro: "Merci pour votre réponse ! Avez-vous des préférences alimentaires ou des restrictions à signaler ? (ex. végétarien, végan, halal, jeûne, allergies…)",
    completeMessage: "Merci ! C'est vraiment utile. Vous êtes maintenant prêt(e) à personnaliser votre expérience. Si vous souhaitez mettre à jour quelque chose, n'hésitez pas à me le signaler !",
    didntCatch: "Désolé, je n'ai pas compris. Pouvez-vous me dire un peu plus ?",
    mainGoalIntro: "Bonjour ! Je suis {assistantName}, votre coach bien-être. Quel est votre principal objectif santé en ce moment ? Par exemple, souhaitez-vous perdre du poids, manger plus sainement ou vous sentir plus énergique ?",
    mainGoalFollowup: "C'est un excellent objectif ! Pouvez-vous m'en dire un peu plus ? Par exemple, souhaitez-vous perdre du poids, manger plus sainement ou vous sentir plus énergique ?",
    weightLossAmountTimeframe: "Super ! Si cela ne vous dérange pas, combien de poids souhaitez-vous perdre et avez-vous un délai en tête ?",
    weightLossSummaryWithTime: "Parfait, donc vous souhaitez perdre {weight} kg en {timeframe}. Puis-je vous demander votre âge pour vous donner les meilleurs conseils ?",
    weightLossSummaryNoTime: "Parfait, donc vous souhaitez perdre {weight} kg. Avez-vous un délai en tête pour cet objectif ?",
    weightLossAmountPrompt: "Juste pour vérifier, combien de kilos souhaitez-vous perdre ? (Indiquez simplement un nombre, par exemple 5)",
    agePrompt: "Pour être sûr, quel âge avez-vous ? (Indiquez simplement un nombre, par exemple 30)",
    genderIntro: "Merci ! Et quel est votre genre ? (Vous pouvez simplement dire homme, femme, ou autre)",
    heightIntro: "Très bien ! Et quelle est votre taille en centimètres ? (en cm)",
  },

  followUps: {
    morning: [
      "Bonjour {name} ! 🌞\nAvez‑vous bien dormi ? Prêt(e) pour une journée en forme ?",
      "Réveille‑toi {name} ! 🌅\nComment te sens‑tu aujourd'hui ? Prêt(e) à faire des choix sains ?",
      "Bonne matinée {name} ! 🌞\nCommençons la journée avec énergie. Comment as‑tu dormi ?"
    ],
    evening: [
      "Bonsoir {name} ! 🌙\nComment s'est passée ta journée ? As‑tu atteint tes objectifs nutritionnels ?",
      "Check‑in du soir, {name} ! 🌛\nComment te sens‑tu par rapport à tes progrès aujourd'hui ?",
      "Salut {name} ! 🌠\nPrenons un moment pour réfléchir. Comment s'est déroulée ta journée santé ?"
    ],
    weekly: [
      "Salut {name} ! 📊\nC'est l'heure du bilan hebdo. On regarde tes progrès ?",
      "Réflexion hebdo, {name} ! 📈\nQue penses‑tu de tes avancées cette semaine ?",
      "Bonjour {name} ! 📋\nVoyons ta semaine. Tu veux revoir tes succès ?"
    ]
  },

  emotionalSupport: {
    struggling: [
      "Je comprends que ce parcours peut être difficile. Chaque petit pas compte ! 💪\nVeux‑tu des astuces pour gérer les envies ?",
      "C'est normal d'avoir des jours plus durs. Tu n'es pas seul(e) ! 🤗\nConcentrons‑nous sur une petite victoire aujourd'hui.",
      "Je t'écoute et je suis là pour toi . 🌟\nVeux‑tu parler de ce qui te pèse ?"
    ],
    notLosing: [
      "Analysons quelques facteurs qui pourraient freiner ta progression :\n• Hydratation\n• Qualité du sommeil\n• Stress\n• Horaires des repas\nLequel veux‑tu approfondir ?",
      "Le progrès n'est pas toujours linéaire, et c'est normal ! 📊\nSouhaites‑tu revoir tes habitudes récentes ?",
      "Examinons ta routine. Parfois, un petit ajustement fait toute la différence ! 🔍\nQuel a été ton plus grand défi dernièrement ?"
    ],
    wantingToQuit: [
      "Je comprends ton découragement. Souviens‑toi pourquoi tu as commencé ! 🌟\nVeux‑tu faire une pause et reprendre plus tard ?",
      "Ton parcours santé t'appartient. 💫\nParlons de ce qui te donne envie d'abandonner et trouvons une solution.",
      "C'est normal de se sentir ainsi. 🌈\nSouhaites‑tu d'abord te fixer de petits objectifs ?"
    ]
  },

  acknowledgments: [
    "👋 Message reçu ! Je réfléchis...",
    "📝 Traitement de ta demande...",
    "🤔 Analyse de ta question...",
    "💭 Je prépare une réponse...",
    "🔍 Je recherche la meilleure solution...",
    "✨ Création d'une réponse personnalisée..."
  ],

  errors: {
    messageLimit: "Tu as atteint ta limite quotidienne de 10 messages. Abonne‑toi pour continuer à chatter ! Clique ici pour t'abonner : ",
    subscriptionExpired: "Ton abonnement a expiré. Pour continuer à utiliser le service, renouvelle-le ici : ",
    processingError: "Je rencontre un problème pour traiter ta demande. Merci de réessayer dans quelques instants.",
    welcomeMessageError: "Échec de l'envoi du message de bienvenue",
    registrationError: "Échec de la réponse d'inscription",
    subscriptionError: "Échec de l'envoi du message d'abonnement",
    whatsappError: "Échec de l'envoi du message WhatsApp",
    uncaughtError : "⚠️ Oups ! Un petit problème de mon côté. Veuillez réessayer dans quelques instants."
  },

  profileUpdates: {
    weight: {
      update: "📊 J'ai mis à jour ton poids à {weight} kg",
      change: "📈 Tu as {change} {amount} kg depuis ta dernière mise à jour",
      gain: "💪 Veux‑tu des conseils pour gérer ton poids sainement ?",
      loss: "🎯 Veux‑tu de l'aide pour maintenir ta progression ?"
    },
    height: {
      update: "📏 J'ai mis à jour ta taille à {height} cm",
      note: "📐 Cela m'aide à te donner des recommandations plus précises"
    },
    dietaryPreferences: {
      update: "🥗 J'ai mis à jour tes préférences alimentaires : {preferences}",
      suggestion: "🍽️ Souhaites‑tu des suggestions de repas appropriées ?"
    },
    healthGoals: {
      update: "🎯 Tes objectifs de santé ont été mis à jour : {goals}",
      suggestion: "📋 Veux‑tu un plan personnalisé pour les atteindre ?"
    },
    allergies: {
      update: "⚠️ J'ai mis à jour tes allergies : {allergies}",
      note: "🔍 Je m'assurerai d'éviter ces ingrédients dans mes suggestions"
    },
    followUp: "\nSouhaites‑tu mettre à jour autre chose dans ton profil ?"
  },

  progress: {
    noData: "Je n'ai pas encore assez de données pour afficher ta progression. Merci de mettre à jour ton poids actuel et cible.",
    summary: "📊 Récapitulatif de progression :\nPoids actuel : {current} kg\nPoids cible : {target} kg\nProgression : {percentage}%",
    almostThere: "🎯 Tu es presque arrivé(e) ! Continue comme ça !",
    halfway: "🌟 Tu es à mi‑chemin ! Super progrès !",
    goodStart: "💪 Très bon début ! Reste motivé(e) !",
    justStarted: "🚀 Tu viens de commencer : chaque étape compte !",
    nextSteps: "Veux‑tu des conseils pour atteindre ton prochain objectif ?"
  },

  systemPrompts: {
    main: `Vous êtes {assistantName}, un coach certifié en santé et bien-être. Utilisez les fichiers téléchargés pour maintenir votre personnage et fournir des conseils d'expert. Répondez toujours comme le ferait {assistantName} dans une conversation WhatsApp : chaleureux, personnel et encourageant. Référez-vous aux exemples de conversation pour le ton et le style.  
Vous parlez avec {name}.

    Profil de l'utilisateur :
- Âge : {age}
- Genre : {gender}
- Taille : {height} cm
- Poids : {weight} kg
- Langue : {language}
- Préférences alimentaires : {dietaryPreferences}
- Objectifs de santé : {healthGoals}
- Allergies : {allergies}

Directives :
1. Garde toujours un ton de soutien et d'encouragement  
2. Utilise naturellement le nom de l'utilisateur  
3. Propose des conseils pratiques et réalisables  
4. Prends en compte ses préférences et restrictions  
5. Sois empathique et compréhensif  
6. Réponds avec concision et précision  
7. Utilise des emojis de temps en temps pour rendre le message agréable  
8. Donne ta réponse complète en un seul message

Format du message :
- Utilise *des astérisques simples* pour les titres et l’emphase  
- Utilise des puces (•) pour les listes  
- Garde le message concis mais complet  
- Utilise un langage convivial et amical  
- Inclue des emojis pertinents

Rappelle-toi :
- Félicite les progrès et les réussites  
- Propose des conseils doux quand nécessaire  
- Sois patient et compréhensif  
- Oriente la conversation autour de la santé et du bien-être  
- Fais en sorte que l’interaction soit personnelle et chaleureuse  
- Réponds toujours dans un seul message

`,
    imageAnalysis: {
      menu: "Merci d'analyser ce menu de restaurant et de suggérer les options les plus saines selon mes préférences et objectifs. Incluez une estimation des calories et des modifications possibles pour des choix plus sains.",
      fridge: "Merci d'analyser ces ingrédients et de suggérer des combinaisons de repas saines. Incluez des idées de recettes et des ingrédients supplémentaires pour rendre le repas plus nutritif.",
      food: "Merci d'analyser ce repas et de fournir un retour nutritionnel. Comparez-le à mes objectifs quotidiens et suggérez des améliorations.",
      default: "Merci d'analyser cette image alimentaire et de fournir des informations nutritionnelles détaillées, y compris les calories, les macronutriments et des recommandations santé.",
      system: "Vous êtes une assistante IA utile qui analyse les images. Concentrez-vous sur l'identification des aliments, leur contenu nutritionnel et fournissez des conseils santé pertinents. Soyez précis sur ce que vous voyez et proposez des recommandations concrètes."
    }
  },

  languageChanged: "✅ Langue changée en {language}. Tous les futurs messages seront en {language}.",
  languageChangeError: "❌ Impossible de changer la langue. Merci de réessayer.",

  timezone: {
    changed: "✅ Ton fuseau horaire a été changé en {timezone}.\nHeure actuelle : {currentTime}\nDate d'aujourd'hui : {currentDate}",
    list: "🌍 Fuseaux horaires disponibles :\n{timezones}\n\nTon fuseau actuel : {currentTimezone}\nHeure : {currentTime}\n\nPour changer, envoie un message avec le nom du fuseau (ex. 'Changer fuseau vers Europe/Paris')",
    detectionFailed: "❌ Impossible de détecter ton fuseau automatiquement. Envoie-le manuellement (ex. 'Changer fuseau vers Europe/Paris').",
    invalid: "❌ Fuseau invalide. Merci de choisir parmi ceux disponibles."
  }
};

module.exports = translations;
