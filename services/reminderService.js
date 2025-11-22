// Required modules
const cron = require('node-cron');
const axios = require('axios');
const mongoose = require('mongoose');
const moment = require('moment-timezone');
const OpenAI = require('openai');

const User = require('../models/User');
const { sendWhatsAppMessage } = require('../utils/whatsapp');
const { generateHealthCoachMessagePrompt } = require('../prompts/reminderPrompt');
const { saveUserThreadId } = require('../controllers/userController');
const config = require('../config/app');


const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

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

function getUserLocalTime(user) {
    // If timezone.name is valid, use it
    if (user.timezone?.name && moment.tz.zone(user.timezone.name)) {
        return moment().tz(user.timezone.name);
    }

    // Fallback to UTC with manual offset if name is missing or invalid
    const offsetMinutes = (user.timezone?.offset || 0) + (user.timezone?.dstOffset || 0);
    return moment.utc().add(offsetMinutes, 'minutes');
}

function isReminderTime(localNow, reminderTime) {
    const [hour, minute] = reminderTime.split(':').map(Number);
    return localNow.hour() === hour && localNow.minute() === minute;
}

const getReminderMessage = async (user, type) => {
    try {
        const userMessage = generateHealthCoachMessagePrompt(user, type);
        const completion = await openai.chat.completions.create({
            model: 'gpt-4',
            messages: [
                { role: 'user', content: userMessage }
            ],
            temperature: 0.7,
        });
        return completion.choices[0].message.content.trim();

        let threadId = user?.threadId || ''
        if (!threadId) {
            threadId = await createThreadIdForUser()
            await saveUserThreadId(user?._id, threadId)
        }

        await openai.beta.threads.messages.create(threadId, {
            role: 'user',
            content: userMessage
        });
        const run = await openai.beta.threads.runs.create(threadId, {
            assistant_id: config.AI_ASSISTANT_ID,
         });

        let aiReply = ""
        const runStatus = await waitForRunCompletion(threadId, run.id);
        if (runStatus?.status === 'completed') {
            const responseMessages = await openai.beta.threads.messages.list(threadId);
            const lastMessage = responseMessages.data[0];

            aiReply = lastMessage.content[0].text.value;
        }

        return aiReply
    } catch (error) {
        throw error
    }
}

const sendReminder = async (user, type) => {
    try {
        const message = await getReminderMessage(user, type)
        const userPhoneNumber = user?.phoneNumber;
        const formattedPhoneNumber = userPhoneNumber?.startsWith('+') ? userPhoneNumber : `+${userPhoneNumber}`;
        await sendWhatsAppMessage(formattedPhoneNumber, message, 'text')
        await User.updateOne({ _id: user._id }, {
            $set: {
                [`lastReminderSent.${type}`]: new Date()
            }
        });
    } catch (error) {
        console.log("Error in : ", error)
    }

}

function shouldSendReminder(user, type, localNow) {
    const last = user.lastReminderSent?.[type];
    return !last || moment(last).isBefore(localNow.startOf('minute'));
}

async function processUserReminders(user) {
    try {
        const localNow = getUserLocalTime(user);
        const day = localNow.format('dddd');

        if (user.reminderPreferences?.morning?.enabled &&
            isReminderTime(localNow, user.reminderPreferences.morning.time) &&
            shouldSendReminder(user, 'morning', localNow)) {
            await sendReminder(user, 'morning');
        }

        if (user.reminderPreferences?.midday?.enabled &&
            isReminderTime(localNow, user.reminderPreferences.midday.time) &&
            shouldSendReminder(user, 'midday', localNow)) {
            await sendReminder(user, 'midday');
        }

        if (user.reminderPreferences?.evening?.enabled &&
            isReminderTime(localNow, user.reminderPreferences.evening.time) &&
            shouldSendReminder(user, 'evening', localNow)) {
            await sendReminder(user, 'evening');
        }

        if (user.reminderPreferences?.weekly?.enabled &&
            user.reminderPreferences.weekly.day === day &&
            isReminderTime(localNow, user.reminderPreferences.weekly.time) &&
            shouldSendReminder(user, 'weekly', localNow)) {
            await sendReminder(user, 'weekly');
        }
    } catch (error) {
        console.error(`Error processing user ${user._id}:`, error?.message);
    }
}

async function processInBatches(users, batchSize = 100, delayMs = 1000) {
    for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        await Promise.allSettled(batch.map(user => processUserReminders(user)));

        // Delay between batches to avoid API limits (OpenAI, WhatsApp)
        await new Promise(resolve => setTimeout(resolve, delayMs));
    }
}


async function checkAndSendReminders() {
    const twentyMinutesAgo = new Date(Date.now() - 20 * 60 * 1000); // 20 minutes

    const users = await User.find({ lastActivity : { $lt : twentyMinutesAgo }});
    await processInBatches(users);

    // for (const user of users) {
    //     const localNow = getUserLocalTime(user);
    //     const day = localNow.format('dddd');

    //     if (user.reminderPreferences?.morning?.enabled &&
    //         isReminderTime(localNow, user.reminderPreferences.morning.time) &&
    //         shouldSendReminder(user, 'morning', localNow)) {
    //         await sendReminder(user, 'morning');
    //     }

    //     if (user.reminderPreferences?.midday?.enabled &&
    //         isReminderTime(localNow, user.reminderPreferences.midday.time) &&
    //         shouldSendReminder(user, 'midday', localNow)) {
    //         await sendReminder(user, 'midday');
    //     }

    //     if (user.reminderPreferences?.evening?.enabled &&
    //         isReminderTime(localNow, user.reminderPreferences.evening.time) &&
    //         shouldSendReminder(user, 'evening', localNow)) {
    //         await sendReminder(user, 'evening');
    //     }

    //     if (user.reminderPreferences?.weekly?.enabled &&
    //         user.reminderPreferences.weekly.day === day &&
    //         isReminderTime(localNow, user.reminderPreferences.weekly.time) &&
    //         shouldSendReminder(user, 'weekly', localNow)) {
    //         await sendReminder(user, 'weekly');
    //     }
    // }
}


const startReminderCronJob = () => {
    cron.schedule('* * * * *', () => {
        checkAndSendReminders();
    });

}

module.exports = { startReminderCronJob }