const { holdingMessages } = require("../utils/holdingMessages");
const { sendWhatsAppMessage } = require("../utils/whatsapp");

exports.sendHoldingMessage = async(user, phoneNumber)=>{
    try{
        const language = user?.language || 'en';
        let index = Math.floor(Math.random() * 20)
        const message = holdingMessages[language] ? holdingMessages[language][index] : holdingMessages.en[index]
        console.log("holding message", message)
        if(message) await sendWhatsAppMessage(phoneNumber, message, 'text')

    }catch(error){
        console.log("Error in send holding message : ", error?.message)
    }
}