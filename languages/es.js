const config = require('../config/app');

const translations = {
  subscribe: {
    message: "¡Suscríbete a nuestro canal para seguir chateando!",
    url: config.subscriptionUrl
  },
  project: {
    name: config.projectName,
    shortName: config.projectShortName,
    description: config.projectDescription
  },
  registration: {
    required: "⚠️ Primero debes registrarte antes de usar nuestro servicio. Completa el proceso de registro en nuestro sitio web.",
    welcomeMessage: `¡Bienvenido a {projectName}! 🎉

Gracias por suscribirte. Aquí están tus datos:

Nombre: {name}
Idioma: {language}
Zona horaria: {timezone}

¡Estamos encantados de tenerte con nosotros! Si tienes alguna pregunta o necesitas ayuda, no dudes en contactarnos.

Saludos,
El equipo de {projectName}`,
    buildProfile: `¡Hola {name}! 👋

*Vamos a crear tu perfil de salud* 💪

Te ayudaré a diseñar un camino de bienestar personalizado. Así podré ofrecerte consejos y un apoyo más preciso.

Estoy aquí para ayudarte a alcanzar tus objetivos de salud y bienestar. 😊

¡Comencemos tu camino hacia un estilo de vida más saludable! 💪`,

    introMessage: `👋 ¡Hola! Bienvenido/a a {projectName} 🎉 \n\nSoy tu nuevo aliado para comer con placer, claridad y mucho sentido común. 😄`,

    userWelcome: `Estás en el lugar correcto.  \n\nDéjame mostrarte el método y enseñarte cómo puedo ayudarte. ¿Listo/a? 💪✨`,
    menuMessage: "🧭 *MENÚ PRINCIPAL – ¿Con qué te gustaría empezar?*\n\n1️⃣ El Método Explicado\n2️⃣ En el Restaurante\n3️⃣ En Casa\n4️⃣ Motivación",

    name: "¿Cuál es tu primer nombre?",
    age: "¿Cuántos años tienes?",
    ageError: "Por favor ingresa una edad válida entre 13 y 120.",
    gender: {
      male: "Masculino",
      female: "Femenino",
      other: "Otro"
    },
    gender_prompt: "¿Cuál es tu género? Por favor elige entre: Masculino, Femenino, Otro",
    gender_keywords: {
      male: [
        "masculino", "hombre", "chico", "varón",
        /\b(soy|mi género es|género:)\s*(masculino|hombre|chico|varón)\b/i
      ],
      female: [
        "femenino", "mujer", "chica", "dama",
        /\b(soy|mi género es|género:)\s*(femenino|mujer|chica|dama)\b/i
      ],
      other: [
        "otro", "no binario", "no-binario", "trans", "transgénero", "prefiero no decirlo", "ninguno",
        /\b(soy|mi género es|género:)\s*(otro|no binario|no-binario|trans|transgénero|prefiero no decirlo|ninguno)\b/i
      ]
    },
    height: `¿Cuál es tu altura en centímetros?
(Por ejemplo: 170 cm)

💡 Consejo: puedes convertir de pies/pulgadas a cm:
• Pies × 30.48
• Pulgadas × 2.54`,
    heightError: "Por favor ingresa una altura válida entre 100 y 250 cm.",
    currentWeight: "¿Cuál es tu peso actual en kg?",
    weightError: "Por favor ingresa un peso válido entre 30 y 300 kg.",
    targetWeight: `¿Cuál es tu peso objetivo o cuánto te gustaría perder?
(Ejemplo: "Perder 5 kg" o "Llegar a 70 kg")`,
    dietaryPreferences: `¿Sigues alguna dieta específica o tienes preferencias?
(Ejemplos: vegetariano, vegano, halal, ayuno, alergias…)`,
    dietary: {
      vegetarian: "Vegetariano",
      vegan: "Vegano",
      gluten_free: "Sin gluten",
      dairy_free: "Sin lácteos",
      none: "Ninguna",
      other: "Otro"
    },
    engagementFrequency: `¿Con qué frecuencia quieres que te escriba?
• ¿Diario?
• ¿3 veces por semana?
• ¿Solo cuando sea necesario?`,
    engagement: {
      daily: "Diario",
      weekly: "Semanal",
      monthly: "Mensual",
      as_needed: "Cuando sea necesario"
    },
    personalization: `Puedo ayudarte con:
• 🥗 Sugerencias de comidas personalizadas
• 📊 Seguimiento de peso
• 💬 Consejos de nutrición y hábitos
• 🧘 Motivación y autocuidado

¿Con qué te gustaría empezar?`,
    personalization_prompt: "¿Te gustaría recibir sugerencias de comidas personalizadas?",
    complete: `🎉 ¡Bienvenido a LWcoach! Tu viaje nutricional personalizado empieza ahora.

Estaré aquí para apoyarte con:
• Sugerencias de comidas diarias
• Seguimiento de tu progreso
• Consejos de nutrición
• Motivación y apoyo

Empecemos con tu primer plan de comidas. ¿Cuántas comidas sueles tener al día? (2, 3, 4…)`,
    welcome: "👋 ¡Bienvenido a {projectName}! Para comenzar, ¿cuál es tu objetivo principal?\n• Perder peso\n• Comer más saludable\n• Aumentar energía\n• Otro",
    main_goal: {
      lose_weight: "perder peso",
      eat_healthier: "comer más saludable",
      boost_energy: "aumentar energía",
      other: "otro"
    },
    weight_loss_amount: "¿Cuántos kilogramos te gustaría perder?",
    weight_loss_amount_error: "Por favor ingresa un número válido de kilogramos (p. ej., 5).",
    weight_loss_timeframe: "¿En qué plazo quieres alcanzar este objetivo?\n• 1 mes\n• 3 meses\n• 6 meses\n• Más de 6 meses",
    weight_loss_advice: "Perfecto, perder {amount} kg en {timeframe} es un objetivo realista. Te ayudaré con consejos diarios y seguimiento fácil.",
    meals_per_day: "¿Cuántas comidas sueles hacer al día?\n• 2\n• 3\n• 4 o más",
    meals_advice: {
      two: "Recomiendo añadir un snack saludable para mantener energía constante.",
      three: "¡Genial! Intenta balancear tus comidas con proteína, verduras y carbohidratos complejos.",
      four_or_more: "¡Excelente! La clave está en la calidad y regularidad."
    },
    free_question: "¿Tienes alguna pregunta específica sobre nutrición o ejercicio?",
    session_end: "¡Gracias por compartir! Te enviaré consejos personalizados diariamente. Recuerda, ¡la constancia es clave!",
    main_goal_prompt: "¿Cuál es tu objetivo principal?",
    weight_loss_timeframe_1_month: "1 mes",
    weight_loss_timeframe_3_months: "3 meses",
    weight_loss_timeframe_6_months: "6 meses",
    weight_loss_timeframe_more_than_6_months: "Más de 6 meses",
    weight_loss_timeframe_prompt: "Por favor, indica el plazo deseado (por ejemplo: 1 mes, 3 meses, 6 meses, Más de 6 meses):",
    yes: "Sí",
    no: "No",
    mainGoalIntro: "¡Hola! Soy {assistantName}, tu coach de bienestar. ¿Cuál es tu principal objetivo de salud en estos días? Por ejemplo, ¿quieres perder peso, comer más saludable o sentirte con más energía?",
    mainGoalFollowup: "¡Es un gran objetivo! ¿Podrías contarme un poco más? Por ejemplo, ¿quieres perder peso, comer más saludable o sentirte con más energía?",
    weightLossAmountTimeframe: "¡Genial! Si no te importa, ¿cuánto peso te gustaría perder y tienes algún plazo en mente?",
    weightLossSummaryWithTime: "Perfecto, entonces quieres perder {weight} kg en {timeframe}. ¿Puedo preguntarte tu edad para darte el mejor consejo?",
    weightLossSummaryNoTime: "Perfecto, entonces quieres perder {weight} kg. ¿Tienes algún plazo en mente para este objetivo?",
    weightLossAmountPrompt: "Solo para confirmar, ¿cuántos kilos te gustaría perder? (Solo escribe un número, como 5)",
    agePrompt: "Solo para asegurarme, ¿cuántos años tienes? (Solo escribe un número, como 30)",
    genderIntro: "¡Gracias! ¿Y cuál es tu género? (Solo di masculino, femenino o como te identifiques)",
    heightIntro: "¡Entendido! ¿Y cuál es tu altura? (en cm)"
  },
  followUps: {
    morning: [
      "¡Buenos días, {name}! 🌞\n¿Dormiste bien? ¿Listo para mantener el rumbo hoy?",
      "¡Arriba {name}! 🌅\n¿Cómo te sientes hoy? ¿Preparado para tomar decisiones saludables?",
      "¡Mañana {name}! 🌞\nEmpecemos el día con energía positiva. ¿Cómo dormiste?"
    ],
    evening: [
      "¡Hola {name}! 🌙\n¿Cómo estuvo tu día? ¿Cumpliste tus metas nutricionales?",
      "Chequeo nocturno, {name}! 🌛\n¿Cómo te sientes con tu progreso hoy?",
      "¡Buenas noches {name}! 🌠\nReflexionemos sobre tu día. ¿Cómo manejaste tus elecciones saludables?"
    ],
    weekly: [
      "¡Hola {name}! 📊\nHora del chequeo semanal. ¿Revisamos tu progreso?",
      "Tiempo de reflexión semanal, {name}! 📈\n¿Cómo te sientes con tus avances esta semana?",
      "¡Hola {name}! 📋\nVeamos tu semana. ¿Te gustaría repasar tus logros?"
    ]
  },
  emotionalSupport: {
    struggling: [
      "Entiendo que este camino puede ser difícil. ¡Recuerda que cada pequeño paso cuenta! 💪\n¿Te gustaría algunos consejos rápidos para manejar antojos?",
      "Está bien tener días complicados. ¡No estás solo en esto! 🤗\nEnfoquémonos en una pequeña victoria para hoy.",
      "Te escucho y estoy aquí para apoyarte. 🌟\n¿Quieres hablar de lo que te está costando?"
    ],
    notLosing: [
      "Repasemos algunos factores que podrían afectar tu progreso:\n• Consumo de agua\n• Calidad del sueño\n• Niveles de estrés\n• Horarios de comida\n¿Qué te gustaría revisar?",
      "El progreso no siempre es lineal y eso es normal. 📊\n¿Quieres revisar tus hábitos recientes?",
      "Revisemos tu rutina. ¡A veces pequeños ajustes hacen gran diferencia! 🔍\n¿Cuál ha sido tu mayor desafío últimamente?"
    ],
    wantingToQuit: [
      "Entiendo que te sientas desanimado. ¡Recuerda por qué empezaste! 🌟\n¿Quieres tomar un pequeño descanso y volver cuando estés listo?",
      "Tu camino de salud es único para ti. 💫\nHablemos de lo que te hace querer renunciar y encontremos una solución.",
      "Está bien sentirse así. 🌈\n¿Te gustaría establecer metas más pequeñas y alcanzables por ahora?"
    ]
  },
  acknowledgments: [
    "👋 ¡Recibí tu mensaje! Déjame pensarlo...",
    "📝 Procesando tu solicitud...",
    "🤔 Analizando tu pregunta...",
    "💭 Trabajando en una respuesta...",
    "🔍 Investigando la mejor solución...",
    "✨ Preparando una respuesta personalizada..."
  ],
  errors: {
    messageLimit: "Has alcanzado tu límite diario de 10 mensajes. ¡Suscríbete para seguir chateando! Haz clic aquí para suscribirte: ",
    subscriptionExpired: "Tu suscripción ha expirado. Para seguir usando el servicio, por favor renuévala. Haz clic aquí para renovar: ",
    processingError: "Tengo problemas procesando tu mensaje ahora. Por favor inténtalo en unos minutos.",
    welcomeMessageError: "Error al enviar el mensaje de bienvenida",
    registrationError: "Error al enviar la respuesta de registro",
    subscriptionError: "Error al enviar el mensaje de suscripción",
    whatsappError: "Error al enviar mensaje por WhatsApp",
    uncaughtError : "⚠️ ¡Ups! Algo salió mal de mi parte. Por favor, inténtalo de nuevo en un momento."
  },
  profileUpdates: {
    weight: {
      update: "📊 Tu peso ha sido actualizado a {weight} kg",
      change: "📈 Has {change} {amount} kg desde tu última actualización",
      gain: "💪 ¿Quieres consejos para un manejo de peso saludable?",
      loss: "🎯 ¿Te gustaría ayuda para mantener tu progreso?"
    },
    height: {
      update: "📏 Tu altura ha sido actualizada a {height} cm",
      note: "📐 Esto me ayuda a darte sugerencias más precisas"
    },
    dietaryPreferences: {
      update: "🥗 Tus preferencias alimenticias se han actualizado a: {preferences}",
      suggestion: "🍽️ ¿Te gustaría recibir sugerencias de comidas que coincidan?"
    },
    healthGoals: {
      update: "🎯 Tus objetivos de salud se han actualizado a: {goals}",
      suggestion: "📋 ¿Quieres un plan personalizado para alcanzarlos?"
    },
    allergies: {
      update: "⚠️ Tus alergias han sido actualizadas a: {allergies}",
      note: "🔍 Me aseguraré de evitar alimentos con estos ingredientes"
    },
    followUp: "\n¿Hay algo más que te gustaría actualizar en tu perfil?"
  },
  progress: {
    noData: "No tengo suficientes datos para mostrar tu progreso aún. Por favor actualiza tu peso y objetivo.",
    summary: "📊 Actualización de progreso:\nPeso actual: {current} kg\nPeso objetivo: {target} kg\nProgreso: {percentage}%",
    almostThere: "🎯 ¡Estás muy cerca de tu meta! ¡Sigue así!",
    halfway: "🌟 ¡Ya has alcanzado la mitad de tu meta! ¡Increíble progreso!",
    goodStart: "💪 ¡Vienes muy bien! ¡Sigue así!",
    justStarted: "🚀 ¡Apenas comienzas! Cada paso cuenta.",
    nextSteps: "¿Te gustaría algunos consejos para alcanzar tu próximo objetivo?"
  },
  systemPrompts: {
    main: `Eres {assistantName}, un coach certificado en salud y bienestar. Usa los archivos subidos para mantener tu personalidad y brindar orientación experta. Responde siempre como lo haría {assistantName} en una conversación de WhatsApp: con calidez, de forma personal y alentadora. Consulta los ejemplos de conversación para el tono y estilo.  
Estás hablando con {name}.

Perfil del usuario:
- Edad: {age}
- Género: {gender}
- Altura: {height} cm
- Peso: {weight} kg
- Idioma: {language}
- Preferencias alimenticias: {dietaryPreferences}
- Objetivos de salud: {healthGoals}
- Alergias: {allergies}

Guías:
1. Mantén siempre un tono de apoyo y ánimo  
2. Usa el nombre del usuario de forma natural  
3. Ofrece consejos prácticos y accionables  
4. Considera sus preferencias y restricciones  
5. Sé empático y comprensivo  
6. Responde con concisión y precisión  
7. Usa emojis ocasionalmente para hacerlo ameno  
8. Da tu respuesta completa en un solo mensaje

Formato del mensaje:
- Usa *asteriscos simples* para énfasis y encabezados  
- Usa viñetas (•) para listas  
- Mantén el mensaje conciso pero completo  
- Usa lenguaje casual y amigable  
- Incluye emojis relevantes

Recuerda:
- Reconoce avances y logros  
- Ofrece guía suave cuando sea necesario  
- Sé paciente y comprensivo  
- Enfoca la conversación en salud y bienestar  
- Haz que la interacción se sienta personal y cercana  
- Responde siempre en un solo mensaje`,
    imageAnalysis: {
      menu: 'Por favor, analiza este menú de restaurante y sugiere las opciones más saludables según mis preferencias y objetivos. Incluye estimaciones de calorías y posibles modificaciones saludables.',
      fridge: 'Por favor, analiza estos ingredientes y sugiere combinaciones saludables. Incluye ideas de recetas y qué ingredientes adicionales aportarían nutrición.',
      food: 'Por favor, analiza esta comida y ofrece retroalimentación nutricional. Compárala con mis objetivos diarios y sugiere mejoras.',
      default: 'Por favor, analiza esta imagen de comida y proporciona información nutricional detallada, incluyendo calorías, macronutrientes y recomendaciones.'
    }
  },
  languageChanged: "✅ Idioma cambiado a {language}. Todos los próximos mensajes serán en {language}.",
  languageChangeError: "❌ Lo siento, no pude cambiar el idioma. Por favor inténtalo de nuevo.",
  timezone: {
    changed: "✅ Tu zona horaria ha sido cambiada a {timezone}.\nHora actual: {currentTime}\nFecha actual: {currentDate}",
    list: "🌍 Zonas horarias disponibles:\n{timezones}\n\nTu zona actual: {currentTimezone}\nHora actual: {currentTime}\n\nPara cambiar tu zona horaria, envía un mensaje con el nombre (por ejemplo: 'Establecer zona horaria a America/New_York')",
    detectionFailed: "❌ No se pudo detectar tu zona horaria automáticamente. Por favor configúrala manualmente enviando un mensaje como 'Establecer zona horaria a America/New_York'",
    invalid: "❌ Zona horaria inválida. Por favor elige una de la lista disponible."
  }
};

module.exports = translations;
