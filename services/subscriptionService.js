const Message = require("../models/Message");
const Plan = require("../models/Plan");
const TokenUsage = require("../models/TokenUsage");
const UserSubscription = require("../models/UserSubscription")

const checkWhatsAppMessageLimit = async(user)=>{
    try{
        if(!user) return false
        const userPlan = await  UserSubscription.findOne({ userId : user?._id, isActive : true })
        
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const baseMatch = {
        userId : user?._id,
        role : "user",
        createdAt: { $gte: todayStart, $lte: todayEnd }
        };

        const [messages, images, files] = await Promise.all([
        Chat.countDocuments({ ...baseMatch, messageType: "text" }),
        Chat.countDocuments({ ...baseMatch, messageType: "image" }),
        Chat.countDocuments({ 
            ...baseMatch,
            messageType: { $nin: ["text", "image"] } 
        })
        ]);

        const tokenUsage = await TokenUsage.aggregate([
            {
                $match: {
                  userId: new mongoose.Types.ObjectId(userId),
                  createdAt: { $gte: todayStart, $lte: todayEnd }
                }
            },
            {
                $group: {
                  _id: null,
                  totalPromptTokens: { $sum: "$promptTokens" },
                  totalCompletionTokens: { $sum: "$completionTokens" },
                  totalTokens: { $sum: "$totalTokens" },
                  totalCost: { $sum: "$cost" }
                }
            }
        ])
        const messageLimit = Number(userPlan?.dailyMessageLimit - messages);
        const imagesLimit = Number(userPlan?.dailyImageLimit - images);
        const filesLimit = Number(userPlan?.dailyPdfLimit - files);

        const totalTokenUsage = tokenUsage[0].totalTokens;
        
        const tpokensLimit = Number(userPlan.dailyTokenLimit - totalTokenUsage)
        return { messageLimit, imagesLimit, filesLimit, tpokensLimit }
    }catch(error){
        return {
            messageLimit : 0, 
            imagesLimit : 0, 
            filesLimit : 0
        }
    }
    
}   

const checkMessageLimit = async(user)=>{
    try{
        if(!user) return false
        const userPlan = await  UserSubscription.findOne({ userId : user?._id, isActive : true })
        
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const baseMatch = {
        userId : user?._id,
        role : "user",
        createdAt: { $gte: todayStart, $lte: todayEnd }
        };

        const [messages, images, video, files] = await Promise.all([
            Message.countDocuments({ ...baseMatch, messageType: "text" }),
            Message.countDocuments({ ...baseMatch, messageType: "image" }),
            Message.countDocuments({ ...baseMatch, messageType: "video" }),
            Message.countDocuments({ ...baseMatch, messageType: "file" })
        ]);

        const tokenUsage = await TokenUsage.aggregate([
            {
                $match: {
                  userId: new mongoose.Types.ObjectId(userId),
                  createdAt: { $gte: todayStart, $lte: todayEnd }
                }
            },
            {
                $group: {
                  _id: null,
                  totalPromptTokens: { $sum: "$promptTokens" },
                  totalCompletionTokens: { $sum: "$completionTokens" },
                  totalTokens: { $sum: "$totalTokens" },
                  totalCost: { $sum: "$cost" }
                }
            }
        ])
        
        const totalTokenUsage = tokenUsage[0].totalTokens;

        const messageLimit = Number(userPlan?.dailyMessageLimit - messages);
        const imagesLimit = Number(userPlan?.dailyImageLimit - images);
        const videosLimit = Number(userPlan?.dailyPdfLimit - video);
        const filesLimit = Number(userPlan?.dailyPdfLimit - files);
        
        const tpokensLimit = Number(userPlan.dailyTokenLimit - totalTokenUsage)

        return { messageLimit, imagesLimit, videosLimit, filesLimit, tpokensLimit }
    }catch(error){
        console.log("error", error.message)
        return {
            messageLimit : 0, 
            imagesLimit : 0, 
            videosLimit : 0,
            filesLimit : 0
        }
    }
    
}   

const craeteSubscription = async(userId, planId)=>{
    try{
        const plan = await Plan.findById(planId)
        if(!plan || !plan.isActive) throw Error("Plan not found");

        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

        const subscription = await UserSubscription.create({
            userId, 
            planId,
            startDate,
            endDate
        })
        return subscription;
    }catch(error){
        throw error
    }
}

module.exports = {
    checkWhatsAppMessageLimit,
    checkMessageLimit,
    craeteSubscription
}