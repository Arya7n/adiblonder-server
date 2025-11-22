const OpenAI = require('openai');
const User = require("../models/User");
const path = require("path");
const fs = require("fs");
const PDFDocument = require('pdfkit');
const util = require("util");

const mkdir = util.promisify(fs.mkdir);
const unlink = util.promisify(fs.unlink);

const { dietIntentPrompt, getDietPlanMessagePrompt, dietPlanPrompt, generateDietPlanPrompt, generateDietPlanPDFPrompt, detectDietPlanIntentPrompt } = require("../prompts/dietIntentPrompt");
const { cloudinary } = require('../config/cloudinary');
const { getTranslation } = require('../languages');
const config = require('../config/app');
const { saveUserThreadId } = require('../controllers/userController');
const { getPromptBykey } = require('../utils/formatPrompt');


const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});


// Enhanced system prompt with more personality and structure
const createSystemPrompt = (user) => {
    const language = user.language || 'en';
    const userName = user.name || 'there';

    return getTranslation('systemPrompts.main', language, {
        projectName: config?.projectName,
        assistantName: config?.assistantName,
        name: userName,
        age: user.age || '',
        gender: user.gender || '',
        height: user.height_cm || "",
        weight: user.weight_kg || "",
        language: user.language || 'English',
        dietaryPreferences: user.dietaryPreferences?.join(', ') || 'None specified',
        healthGoals: user.healthGoals?.join(', ') || 'General wellness',
        allergies: user.allergies?.join(', ') || 'None specified',

        weightLossGoal: user?.weightLossGoal || "",
        weightLossTimeframe: user?.weightLossTimeframe || "",
        mainGoal: user?.mainGoal || "",
    });
};

const createThreadIdForUser = async () => {
    try {
        const thread = await openai.beta.threads.create()
        return thread?.id
    } catch (error) {
        return null;
    }
}

const waitForRunCompletion = (threadId, runId, timeoutMs = 300000) => {
    const runPromise = async () => {
        let runStatus;
        do {
            await new Promise(resolve => setTimeout(resolve, 1500));
            runStatus = await openai.beta.threads.runs.retrieve(threadId, runId);
            console.log("runStatus", runStatus?.status);

            if (['failed', 'cancelled', 'expired'].includes(runStatus.status)) {
                throw new Error(`Run ${runStatus.status}: ${runStatus.last_error?.message || 'Unknown error'}`);
            }
        } while (runStatus.status !== 'completed');

        return runStatus;
    };

    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Run timeout')), timeoutMs);
    });

    return Promise.race([runPromise(), timeoutPromise]);
}

// const detectDietPlanIntent = async (userMessage) => {
//     try {
//         const response = await openai.chat.completions.create({
//             model: "gpt-4o-mini",
//             messages: [
//                 { role: "system", content: dietIntentPrompt },
//                 { role: "user", content: userMessage }
//             ],
//             temperature: 0,
//         });

//         const content = response.choices[0].message.content;
//         return JSON.parse(content);
//     } catch (err) {
//         console.warn("❌ Failed to detect diet plan intent:", err.message);
//         return { wantsDietPlan: false, days: null };
//     }
// }

const functions = [
    {
      name: "detect_diet_plan_intent",
      description: "Detect if the user wants a new or modified diet plan",
      parameters: {
        type: "object",
        properties: {
          wantsDietPlan: {
            type: "boolean",
            description: "True if the user wants a new or updated diet plan",
          }
        },
        required: ["wantsDietPlan"]
      }
    }
  ];

  
const detectDietPlanIntent = async (user, userMessage) => {
    let tokenUsage = {
        prompt_tokens : 0,
        completion_tokens : 0,
        total_tokens : 0
      }
    try {
        // const response = await openai.chat.completions.create({
        //     model: "gpt-4o-mini",
        //     messages,
        //     functions,
        //     function_call: { name: "detect_diet_plan_intent" },
        //     temperature: 0,
        // });
        // const args = response.choices[0].message.function_call.arguments;
        
        // let threadId = user?.threadId || ''
        console.log( config.AI_ASSISTANT_ID)
        let threadId =''
        if (!threadId) {
            threadId = await createThreadIdForUser()
            await saveUserThreadId(user?._id, threadId)
        }

        // let userPrompt = await getPromptBykey({ key : 'detect_meal_plan_intent', user, userMessage})
        // console.log("userPrompt", userPrompt)
        await openai.beta.threads.messages.create(threadId, {
            role: 'user',
            content: userMessage
        });
        const run = await openai.beta.threads.runs.create(threadId, {
            assistant_id: config.AI_ASSISTANT_ID,
            // instructions : `You are a strict intent detector. Only return "wantsDietPlan: true" if the user is **clearly asking** for a new or modified diet plan in their latest message. Do not rely on past messages to assume intent. 
            //      Always return:
            //      { "wantsDietPlan": true/false }`,
            instructions : detectDietPlanIntentPrompt
       });

        const runStatus = await waitForRunCompletion(threadId, run.id);
        if (runStatus?.status === 'completed') {
            const responseMessages = await openai.beta.threads.messages.list(threadId);
            const lastMessage = responseMessages?.data[0];

            const completedRun = await openai.beta.threads.runs.retrieve(threadId, run.id);
            tokenUsage = completedRun?.usage
                   
            let response = lastMessage?.content[0]?.text?.value || "";
            try{
                let jsonData =  JSON.parse(response);
                jsonData.tokenUsage = tokenUsage
                return jsonData;
            }catch(error){
                return { wantsDietPlan: false, days: null, tokenUsage };
            }
        }
        // return JSON.parse(args);
    } catch (err) {
        console.warn("❌ Failed to detect diet plan intent:", err.message);
        return { wantsDietPlan: false, days: null, tokenUsage };
    }
}
const generateDietPlanContent = async (userMessage, userId) => {
    let tokenUsage = {
        prompt_tokens : 0,
        completion_tokens : 0,
        total_tokens : 0
      }
    try {
        const user = await User.findById(userId)
        let userProfile = "";
        if (user) {
            userProfile = `
        name: ${user?.name || ''},
        age: ${user?.age || ''},
        gender: ${user?.gender || ''},
        height: ${user?.height_cm || ''} cm,
        weight: ${user?.weight_kg || ''} kg,
        language: ${user?.language || 'English'},
        dietaryPreferences: ${user?.dietaryPreferences?.join(', ') || 'None specified'},
        healthGoals: ${user?.healthGoals?.join(', ') || 'General wellness'},
        allergies: ${user?.allergies?.join(', ') || 'None specified'},
        dailyCalorieGoal: ${user?.dailyCalorieGoal || 'None specified'},
        weightLossGoal: ${user?.weightLossGoal || ''},
        weightLossTimeframe: ${user?.weightLossTimeframe || ''},
        mainGoal: ${user?.mainGoal || 'None specified'},
        mealPreferences: ${user?.mealPreferences || 'None specified'}
        `.trim();
        }

        let threadId = user?.threadId || ''
        if (!threadId) {
            threadId = await createThreadIdForUser()
            await saveUserThreadId(user?._id, threadId)
        }

        let userPrompt ="";
        if(config?.needDietPlanPdf){
            userPrompt= generateDietPlanPDFPrompt(user, userMessage)
        }else{
            // userPrompt= generateDietPlanPrompt(user, userMessage)
            userPrompt = await getPromptBykey({ key : 'generate_meal_plan', user, userMessage})
        }
        await openai.beta.threads.messages.create(threadId, {
            role: 'user',
            content: userMessage
        });
        const run = await openai.beta.threads.runs.create(threadId, {
            assistant_id: config.AI_ASSISTANT_ID,
            instructions : userPrompt,
            tools: [{ type: "file_search" }],
        });

        const runStatus = await waitForRunCompletion(threadId, run.id);
        if (runStatus?.status === 'completed') {
            const responseMessages = await openai.beta.threads.messages.list(threadId);
            const lastMessage = responseMessages?.data[0];

            let response = lastMessage?.content[0]?.text?.value || "";

            const completedRun = await openai.beta.threads.runs.retrieve(threadId, run.id);
            tokenUsage = completedRun?.usage
            
            return { aiReply : response, tokenUsed : tokenUsage };
        }

        // const response = await openai.chat.completions.create({
        //     model: "gpt-4",
        //     messages: [
        //         { role: "system", content: systemPrompt + dietPlanPrompt(userMessage) },
        //         { role: "user", content: userMessage}
        //     ],
        //     temperature: 0.7,
        //     max_tokens: 1500
        // });

        // return response.choices[0].message.content.trim();
    } catch (error) {
        console.error("❌ Error generating diet content:", error.message);
        return false;
    }
}

const removeEmojis = (text) => {
    return text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '');
};


const generatePDF = async (content, userId) => {
    let cleanedContent = removeEmojis(content)

    const filename = `diet-plan-${userId}-${Date.now()}.pdf`;
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const localPath = path.join(uploadsDir, filename);

    await mkdir(uploadsDir, { recursive: true });

    const doc = new PDFDocument({ margin: 50 });
    const writeStream = fs.createWriteStream(localPath);
    doc.pipe(writeStream);

    // === HEADER (Optional Logo) ===
    const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
    const logoWidth = 50;
    const logoX = doc.page.width - doc.page.margins.right - logoWidth;
    if (fs.existsSync(logoPath)) {
        doc.image(logoPath, logoX, 40, { width: logoWidth });
    }

    doc.moveDown(5);

    const lines = cleanedContent?.split('\n');

    for (let line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
            doc.moveDown(0.5);
            continue;
        }

        if(trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.includes("PERSONALIZED")){
            doc.font('Helvetica-Bold').fontSize(18).text(trimmed.replace(/\*/g, '').trim(), { align: 'center', lineGap: 4 });   
            doc.moveDown(2);
        }
        else if (trimmed.startsWith('*') && trimmed.endsWith('*')) {
            doc.font('Helvetica-Bold').fontSize(16).text(trimmed.replace(/\*/g, '').trim(), { lineGap: 4 });
            doc.moveDown(0.3);
        } else if (trimmed.startsWith('✅')) {
            doc.font('Helvetica-Bold').fontSize(14).text(trimmed.replace(/\*/g, '').trim(), { lineGap: 4 });
            doc.moveDown(0.2);
        } else if (trimmed.startsWith('👤')) {
            doc.font('Helvetica-Bold').fontSize(14).text(trimmed.replace(/\*/g, '').trim(), { lineGap: 4 });
            doc.moveDown(0.3);
        } else if (trimmed.startsWith('•') || trimmed.replace(/\*/g, '').startsWith('-')) {
            doc.font('Helvetica').fontSize(12).text(trimmed.replace(/\*/g, ''), { indent: 20 });
        } else if (trimmed.toLowerCase().includes('hydration')) {
            doc.font('Helvetica-Bold').fontSize(14).text(trimmed.replace(/\*/g, ''), { lineGap: 4 });
            doc.moveDown(0.3);
        } else {
            doc.font('Helvetica').fontSize(12).text(trimmed.replace(/\*/g, ''), { lineGap: 4 });
        }
    }

    doc.end();

    await new Promise((resolve, reject) => {
        writeStream.on('finish', resolve);
        writeStream.on('error', reject);
    });

    let fileUrl = process.env.APP_URL + '/uploads/' + filename;
    return { fileUrl, filename, mediaType: "document" };
};

const generateWhatsAppDietPlanMessage = async (userId, userMessage, pdfContent, pdfUrl) => {
    try {
        const user = await User.findById(userId)
        const prompt = getDietPlanMessagePrompt(userMessage, pdfContent, pdfUrl);
        const response = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.8,
        });

        console.log("diet whatsapp message : ", response.choices[0]?.message?.content.trim())
        return response.choices[0]?.message?.content.trim();
    } catch (error) {
        return false
    }
}

module.exports = {
    detectDietPlanIntent,
    generateDietPlanContent,
    generatePDF,
    generateWhatsAppDietPlanMessage
}