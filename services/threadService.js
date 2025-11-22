const cron = require('node-cron');

const User = require("../models/User");

const refreshUserThread = async()=>{
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago
    try{
        await User.updateMany(
            {
                $or : [
                    { plan : 'free'},
                    { plan : ''},
                    { plan : null},
                    { plan : { $exists : false }}
                ],
                lastActivity : { $lt : twoHoursAgo },
            },
            {
                $unset : { threadId : 1 }
            }
        )

    }catch(error){
        console.log("Error :", error?.message)
    }
}
const startThreadRefreshCronJob = () => {
    cron.schedule('0 * * * *', () => {
        refreshUserThread();
    });

}

module.exports = { startThreadRefreshCronJob }