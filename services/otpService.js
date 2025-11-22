const config = require("../config/app");
const Otp = require("../models/Otp");
const { sendEmail } = require("./emailService");

const genrateOtp = ()=> Math.floor(100000 + Math.random() * 900000).toString();

exports.sendOtp = async({email, subject})=>{
    try{
        if(!subject) subject = `${config.projectName} Signup Verification Code`
       const code = genrateOtp();
        const expiresAt = new Date(Date.now() + parseInt(process.env.OTP_EXPIRE_MINUTES) * 60000);
        await Otp.deleteMany({ email });
        await Otp.create({ email, code, expiresAt });
        const message = `Your verification code ${code}`
        await sendEmail({ to : email, subject, text : message});
        return true;
    }catch(error){
        console.log("Otp sent Failed : ", error)
         throw error.message
    }
}

exports.verifyOtp = async (email, code) => {
    const otpRecord = await Otp.findOne({ email, code });
  
    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      return false;
    }
  
    await Otp.deleteOne({ _id: otpRecord._id }); // One-time use
    return true;
};