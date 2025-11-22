const config = require('../config/app');

const translations = {
  subscribe: {
    message: "Iscriviti al nostro canale per continuare a chattare!",
    url: config.subscriptionUrl
  },
  project: {
    name: config.projectName,
    shortName: config.projectShortName,
    description: config.projectDescription
  },
  registration: {
    required: `⚠️ Devi registrarti prima di usare il nostro servizio. Completa la registrazione dal nostro portale: ${config.subscriptionUrl}`,
    welcomeMessage: `Benvenuto su {projectName}! 🎉

Grazie per esserti iscritto! Ecco le tue informazioni:

Nome: {name}
Lingua: {language}
Fuso orario: {timezone}

Siamo felici di averti con noi! Se hai domande o hai bisogno di aiuto, scrivici pure.

Un caro saluto,
Il team di {projectName}`,
    buildProfile: `Ciao {name}! 👋

*Costruiamo il tuo profilo salute!* 💪

Ti guiderò in un percorso personalizzato per te, per offrirti consigli più precisi ed efficaci.

Sono qui per aiutarti a raggiungere i tuoi obiettivi di benessere! Chiedimi pure su nutrizione, esercizio o benessere generale. 😊

Iniziamo il viaggio verso uno stile di vita più sano! 💪`,
    introMessage: `👋 Ciao! Benvenuto su {projectName} 🎉\n\nSono la tua alleata per mangiare con piacere, chiarezza e buon senso! 😄`,
    userWelcome: `Sei nel posto giusto.\n\nTi spiego subito come funziona e in che modo posso aiutarti. Pronto/a? 💪✨`,
    menuMessage: "🧭 *MENU PRINCIPALE – Cosa vuoi esplorare?*\n\n1️⃣ Il Metodo Spiegato\n2️⃣ Al Ristorante\n3️⃣ A Casa\n4️⃣ Motivazione",
    name: "Qual è il tuo nome?",
    age: "Quanti anni hai?",
    ageError: "Per favore inserisci un'età valida tra 13 e 120 anni.",
    gender: {
      male: "Maschio",
      female: "Femmina",
      other: "Altro"
    },
    gender_prompt: "Qual è il tuo genere? Scegli tra: Maschio, Femmina, Altro",
    height: `Qual è la tua altezza in centimetri?
(Per esempio: 170 cm)

💡 Suggerimento: puoi convertire da piedi/pollici a cm:
• Piedi → cm: moltiplica per 30.48
• Pollici → cm: moltiplica per 2.54`,
    heightError: "Per favore inserisci un'altezza valida tra 100 e 250 cm.",
    currentWeight: "Qual è il tuo peso attuale in kg?",
    weightError: "Per favore inserisci un peso valido tra 30 e 300 kg.",
    targetWeight: `Qual è il tuo peso target o quanto vorresti perdere?
(Es: "Perdere 5kg" o "Raggiungere 70kg")`,
    dietaryPreferences: `Segui una dieta specifica o hai preferenze alimentari? 
(Esempi: vegetariano, vegano, halal, fasting, allergie…)`,
    dietary: {
      vegetarian: "Vegetariano",
      vegan: "Vegano",
      gluten_free: "Senza glutine",
      dairy_free: "Senza latticini",
      none: "Nessuna",
      other: "Altro"
    },
    engagementFrequency: `Con quale frequenza vuoi che ti scriva?
• Quotidianamente?
• 3 volte a settimana?
• Solo quando serve?`,
    engagement: {
      daily: "Quotidiano",
      weekly: "Settimanale",
      monthly: "Mensile",
      as_needed: "Quando serve"
    },
    personalization: `Posso aiutarti con:
• 🥗 Suggerimenti pasto personalizzati
• 📊 Monitoraggio peso
• 💬 Consigli & abitudini nutrizionali
• 🧘 Motivazione & cura di sé

Da cosa vuoi iniziare?`,
    personalization_prompt: "Vuoi suggerimenti pasto personalizzati?",
    complete: `🎉 Benvenuto/a su LWcoach! Inizia qui il tuo percorso nutrizionale personalizzato.

Ti seguirò con:
• Suggerimenti pasto quotidiani
• Monitoraggio dei progressi
• Consigli nutrizionali
• Motivazione & supporto

Iniziamo col tuo primo piano pasti! Quanti pasti consumi di solito al giorno? (2, 3, 4…)`,
    welcome: "👋 Benvenuto/a su {projectName}! Per cominciare, qual è il tuo obiettivo principale?\n• Perdere peso\n• Mangiare più sano\n• Aumentare energia\n• Altro",
    main_goal: {
      lose_weight: "perdere peso",
      eat_healthier: "mangiare più sano",
      boost_energy: "aumentare energia",
      other: "altro"
    },
    weight_loss_amount: "Quanti kg vorresti perdere?",
    weight_loss_amount_error: "Per favore inserisci un numero valido di chilogrammi (es: 5).",
    weight_loss_timeframe: "In quanto tempo vuoi raggiungere questo obiettivo?\n• 1 mese\n• 3 mesi\n• 6 mesi\n• Oltre 6 mesi",
    weight_loss_advice: "Perfetto, perdere {amount} kg in {timeframe} è realistico. Ti darò consigli e tracciamenti giornalieri.",
    meals_per_day: "Quanti pasti fai solitamente al giorno?\n• 2\n• 3\n• 4 o più",
    meals_advice: {
      two: "Consiglio uno spuntino salutare per mantenere energia.",
      three: "Ottimo! Cerca di bilanciare proteine, verdure e carboidrati complessi.",
      four_or_more: "Fantastico, l'importante è qualità e regolarità!"
    },
    free_question: "Hai domande specifiche su nutrizione o esercizio?",
    session_end: "Grazie per aver condiviso! Ti invierò consigli personalizzati ogni giorno. La costanza è fondamentale!",
    main_goal_prompt: "Qual è il tuo obiettivo principale?",
    weight_loss_timeframe_1_month: "1 mese",
    weight_loss_timeframe_3_months: "3 mesi",
    weight_loss_timeframe_6_months: "6 mesi",
    weight_loss_timeframe_more_than_6_months: "Oltre 6 mesi",
    weight_loss_timeframe_prompt: "Inserisci il periodo desiderato (es: 1 mese, 3 mesi, 6 mesi…):",
    yes: "Sì",
    no: "No",
    gender_keywords: {
      male: [ "maschio", "uomo", "ragazzo", "guy" ],
      female: [ "femmina", "donna", "ragazza", "lady" ],
      other: [ "altro", "non binario", "nonbinary", "trans" ]
    },
    currentWeightIntro: "Grazie! E qual è il tuo peso attuale? (in kg)",
    targetWeightIntro: "E hai un peso obiettivo in mente? (in kg)",
    targetWeightError: "Nessun problema! Se hai un peso obiettivo, dimmelo. Altrimenti va bene così.",
    dietaryPreferencesIntro: "Grazie! Hai preferenze o limitazioni alimentari? (es: vegetariano, vegano, nessuno)",
    completeMessage: "Grazie! È molto utile. Sei pronto/a – userò queste info per personalizzare la tua esperienza. Se vuoi cambiare qualcosa, dimmelo pure!",
    didntCatch: "Scusa, non ho capito. Puoi dirmi di più?",
    mainGoalIntro: "Ciao! Sono {assistantName}, la tua coach salute. Qual è il tuo obiettivo principale? Per esempio, vuoi perdere peso, mangiare meglio o avere più energia?",
    mainGoalFollowup: "Ottimo obiettivo! Puoi dirmi qualcosa in più? Per esempio, vuoi perdere peso, mangiare meglio o avere più energia?",
    weightLossAmountTimeframe: "Perfetto! Posso chiederti quanti kg vuoi perdere e in che periodo?",
    weightLossSummaryWithTime: "Bene, vuoi perdere {weight} kg in {timeframe}. Posso chiederti anche l'età per darti il miglior consiglio?",
    weightLossSummaryNoTime: "Bene, vuoi perdere {weight} kg. Hai un periodo in mente?",
    weightLossAmountPrompt: "Per chiarire, quanti kg vuoi perdere? (es: 5)",
    agePrompt: "Per cortesia, quanti anni hai? (es: 30)",
    genderIntro: "Grazie! E qual è il tuo genere? (puoi dire maschio, femmina o come ti identifichi)",
    heightIntro: "Capito! E quanto sei alto/a? (in cm)"
  },
  followUps: {
    morning: [
      "Buongiorno, {name}! Nuova giornata = nuova energia 🌞\nHai dormito bene? Pronto/a per restare in carreggiata?",
      "Svegliati, {name}! 🌅\nCome ti senti oggi? Pronto/a per fare scelte salutari?",
      "Mattina {name}! 🌞\nIniziamo con energia positiva. Come hai dormito?"
    ],
    evening: [
      "Ciao {name}! 🌙\nCom'è andata la giornata? Hai seguito i tuoi obiettivi nutrizionali?",
      "Controllo serale, {name}! 🌛\nCome ti senti riguardo ai progressi di oggi?",
      "Ciao {name}! 🌠\nFacciamo il punto sulla giornata. Ti sei detto/a in linea con le scelte salutari?"
    ],
    weekly: [
      "Ciao {name}! 📊\nÈ il momento della tua revisione settimanale. Vuoi rivedere i progressi?",
      "Riflessione settimanale, {name}! 📈\nCome ti senti rispetto ai progressi di questa settimana?",
      "Ciao {name}! 📋\nGuardiamo la tua settimana. Vuoi rivedere i successi?"
    ]
  },
  emotionalSupport: {
    struggling: [
      "Capisco che questo percorso può essere difficile. Ricorda, ogni piccolo passo conta! 💪\nTi serve qualche consiglio per gestire le voglie?",
      "Va bene avere giornate complicate. Non sei solo/a in questo! 🤗\nConcentriamoci su una piccola vittoria di oggi.",
      "Ti ascolto, e sono qui per te. 🌟\nVuoi parlare di cosa rende tutto più difficile?"
    ],
    notLosing: [
      "Rivediamo alcuni fattori che potrebbero influenzare i tuoi progressi:\n• Idratazione\n• Qualità del sonno\n• Livelli di stress\n• Orari dei pasti\nSu cosa vuoi concentrarti?",
      "I progressi non sono sempre lineari, è normale! 📊\nVuoi rivedere le tue ultime abitudini?",
      "Controlliamo la routine. A volte piccoli aggiustamenti fanno la differenza! 🔍\nQual è stata la tua sfida più grande?"
    ],
    wantingToQuit: [
      "Capisco che ti senti scoraggiato/a. Ricorda il motivo per cui hai iniziato! 🌟\nVuoi prenderti una pausa o tornare quando ti senti pronto/a?",
      "Il tuo percorso è unico. 💫\nParliamo di cosa ti fa pensare di mollare e troviamo una soluzione insieme.",
      "Va bene sentirsi così. 🌈\nVuoi fissare obiettivi più piccoli e raggiungibili?"
    ]
  },
  acknowledgments: [
    "👋 Messaggio ricevuto! Sto riflettendo...",
    "📝 Sto elaborando la tua richiesta...",
    "🤔 Analizzo la tua domanda...",
    "💭 Sto lavorando su una risposta...",
    "🔍 Cerco la risposta migliore...",
    "✨ Creo una risposta personalizzata..."
  ],
  errors: {
    messageLimit: "Hai raggiunto il limite di 10 messaggi al giorno. Iscriviti per continuare! Clicca qui per iscriverti: ",
    subscriptionExpired: "La tua iscrizione è scaduta. Rinnovala per continuare. Clicca qui per rinnovare: ",
    processingError: "Ho difficoltà a gestire il tuo messaggio in questo momento. Riprova tra poco.",
    welcomeMessageError: "Impossibile inviare il messaggio di benvenuto",
    registrationError: "Errore durante la registrazione",
    subscriptionError: "Errore nell'invio del messaggio di iscrizione",
    whatsappError: "Errore nell'invio del messaggio WhatsApp",
    uncaughtError : "⚠️ Ops! Qualcosa è andato storto da parte mia. Riprova tra poco, per favore."
  },
  profileUpdates: {
    weight: {
      update: "📊 Ho aggiornato il tuo peso a {weight}kg",
      change: "📈 Hai {change} {amount}kg dal tuo ultimo aggiornamento",
      gain: "💪 Vuoi consigli per gestire il peso in modo sano?",
      loss: "🎯 Vuoi aiuto per mantenere i progressi?"
    },
    height: {
      update: "📏 Ho aggiornato la tua altezza a {height}cm",
      note: "📐 Questo mi aiuta a fornire consigli nutrizionali più precisi"
    },
    dietaryPreferences: {
      update: "🥗 Ho aggiornato le tue preferenze alimentari: {preferences}",
      suggestion: "🍽️ Vuoi suggerimenti pasti in base alle tue preferenze?"
    },
    healthGoals: {
      update: "🎯 Ho aggiornato i tuoi obiettivi salute: {goals}",
      suggestion: "📋 Vuoi un piano personalizzato per raggiungerli?"
    },
    allergies: {
      update: "⚠️ Ho aggiornato le tue allergie: {allergies}",
      note: "🔍 Eviterò di suggerirti cibi con questi ingredienti"
    },
    followUp: "\nC'è altro che vuoi aggiornare?"
  },
  progress: {
    noData: "Non ho abbastanza dati per mostrarti i progressi. Aggiorna peso e obiettivo.",
    summary: "📊 Aggiornamento:\nPeso attuale: {current}kg\nObiettivo: {target}kg\nAvanzamento: {percentage}%",
    almostThere: "🎯 Sei quasi arrivato/a! Continua così, ce la fai!",
    halfway: "🌟 Sei a metà strada! Ottimi progressi!",
    goodStart: "💪 Hai iniziato bene! Continua così!",
    justStarted: "🚀 Hai appena iniziato! Ogni passo conta!",
    nextSteps: "Vuoi qualche consiglio per il prossimo traguardo?"
  },
  systemPrompts: {
    main: `Sei {assistantName}, un coach certificato di salute e benessere. Usa i file caricati per mantenere la tua personalità e offrire una guida esperta. Rispondi sempre come farebbe {assistantName} in una conversazione WhatsApp: con calore, in modo personale e incoraggiante. Fai riferimento agli esempi di conversazione per tono e stile.  
Stai parlando con {name}.

Profilo utente:
- Età: {age}
- Genere: {gender}
- Altezza: {height} cm
- Peso: {weight} kg
- Lingua: {language}
- Preferenze alimentari: {dietaryPreferences}
- Obiettivi salute: {healthGoals}
- Allergie: {allergies}
- Obiettivo perdita peso: {weightLossGoal}
- Periodo perdita peso: {weightLossTimeframe}
- Obiettivo principale: {mainGoal}

Linee guida:
1. Mantieni tono di supporto e incoraggiante
2. Usa il nome utente con naturalezza
3. Dai consigli pratici e utili
4. Considera preferenze e restrizioni
5. Sii empatico/a
6. Mantieni risposte concise e informative
7. Usa emoji occasionalmente per coinvolgere
8. Dai la risposta completa in un solo messaggio

Formato:
- Usa *asterischi* per enfasi
- Usa elenchi puntati (•)
- Mantieni messaggio conciso e completo
- Linguaggio colloquiale e amichevole
- Includi emoji rilevanti

Ricorda:
- Riconosci progressi e risultati
- Offri guida gentile quando serve
- Sii paziente e comprensivo
- Mantieni la conversazione su salute e benessere
- Fai sentire la persona ascoltata e supportata
- Rispondi sempre in un solo messaggio completo`,
    imageAnalysis: {
      menu: 'Analizza questo menu e suggerisci le opzioni più sane in base ai miei obiettivi. Includi stima calorie e modifiche possibili.',
      fridge: 'Analizza questi ingredienti e suggerisci abbinamenti salutari. Includi idee per ricette e ingredienti extra per più nutrizione.',
      food: 'Analizza questo pasto e fornisci informazioni nutrizionali dettagliate. Confrontalo con i miei obiettivi giornalieri e suggerisci miglioramenti.',
      default: 'Analizza questa foto di cibo e fornisci dettagli su calorie, macronutrienti e consigli salutari.'
    }
  },
  languageChanged: "✅ Lingua cambiata in {language}. Tutti i messaggi futuri saranno in {language}.",
  languageChangeError: "❌ Mi dispiace, non sono riuscito a cambiare lingua. Riprova più tardi.",
  timezone: {
    changed: "✅ Il tuo fuso orario è stato cambiato in {timezone}.\nOra locale: {currentTime}\nData: {currentDate}",
    list: "🌍 Fusi orari disponibili:\n{timezones}\n\nFuso attuale: {currentTimezone}\nOra locale: {currentTime}\n\nPer cambiare fuso, scrivi ad esempio: 'Set timezone to America/New_York'",
    detectionFailed: "❌ Non ho potuto rilevare automaticamente il tuo fuso orario. Per favore impostalo manualmente, es: 'Set timezone to Europe/Rome'",
    invalid: "❌ Fuso orario non valido. Scegli tra quelli disponibili."
  }
};

module.exports = translations;
