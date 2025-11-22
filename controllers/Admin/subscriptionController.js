const Plan = require("../../models/Plan")
const User = require("../../models/User")
const UserSubscription = require("../../models/UserSubscription")
const { craeteSubscription } = require("../../services/subscriptionService")

const updateUserSubscription = async(req,res)=>{
    try{
        const { userId, planId } = req.body
        if(!userId || !planId) return res.status(400).json({
            status : false,
            message : "User Id and Plan Id is reqiuired",
        })

        const [user, plan] = await Promise.all([
            User.findById(userId),
            Plan.findById(planId)
        ])

        if(!user) return res.status(400).json({
            status : false,
            message : "User not found",
        })
        if(!plan) return res.status(400).json({
            status : false,
            message : "Plan not found",
        })

        // ctreate user plan 
        const subscription = await craeteSubscription(userId, planId)
        res.status(201).json({
            status : true,
            message : "User subscription updated"
        })
        await UserSubscription.updateMany({ userId, _id : { $ne : subscription?._id } , isActive : true }, { $set : { isActive : false }})
    }catch(error){
        return res.status(500).json({
            status: false,
            error: 'Server Error'
        })
    }
}

module.exports = {
    updateUserSubscription   
}