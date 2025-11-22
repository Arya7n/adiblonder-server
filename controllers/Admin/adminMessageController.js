const Chat = require("../../models/Chat")
const User = require("../../models/User")
const { sendWhatsAppMessage } = require("../../utils/whatsapp")

const sendAdminMessageToUser = async (req, res) => {
    try {
        const { userId } = req.params
        const user = await User.findById(userId)
        if (!userId || !user) {
            return res.status(400).json({ status: false, message: "user not found" })
        }
        if (user?.ai_response_enabled !== false) {
            return res.status(428).json({
                status: false,
                message: "AI response has been automatically restarted after 5 minutes of inactivity."
            })
        }

        const { message, type = "text" } = req.body;
        const userPhoneNumber = user?.phoneNumber;
        const formattedPhoneNumber = userPhoneNumber?.startsWith('+') ? userPhoneNumber : `+${userPhoneNumber}`;

        console.log("formattedPhoneNumber", formattedPhoneNumber)
        await sendWhatsAppMessage(formattedPhoneNumber, message?.trim(), type)
        return res.status(201).json({
            status: true,
            message
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'Server error',
            error: error.message
        })
    }
}


const checkAndUpdateAiResponse = async (user) => {
    try {
        const beforeFiveMInutes = Date.now() -5 * 60 * 1000;
        const latestChat = await Chat.find({ userId: user?._id })
            .limit(1)
            .sort({ createdAt: -1 })

        if (latestChat?.length > 0) {
            const lastMessage = latestChat[0];
            const lastMessageTime = new Date(lastMessage.createdAt).getTime();
            console.log("lastMessageTime", lastMessageTime)
            console.log("beforeFiveMInutes", beforeFiveMInutes)
            if (lastMessage?.userMessage && lastMessageTime < beforeFiveMInutes) {
                let updatedUser = await User.findByIdAndUpdate(user?._id, { ai_response_enabled: true }, { new: true })
                console.log("ai has enables due to inactivity")
                return updatedUser;
            }
        }
        return user
    } catch (error) {
        console.log(error)
        return user
    }
}
module.exports = {
    sendAdminMessageToUser,
    checkAndUpdateAiResponse,
}