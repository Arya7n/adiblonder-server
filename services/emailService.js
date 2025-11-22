const brevo = require('../config/brevo');

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const sender = {
      email: process.env.BREVO_SENDER_EMAIL,
      name: process.env.BREVO_SENDER_NAME,
    };

    const receivers = [{ email: to }];

    const response = await brevo.sendTransacEmail({
      sender,
      to: receivers,
      subject,
      textContent : text,
      htmlContent: html,
    });

    console.log(`📧 Email sent to ${to} (Message ID: ${response?.messageId})`);
  } catch (error) {
    console.error("❌ Brevo send email error:", error.response?.body || error.message);
    throw new Error("Failed to send email via Brevo");
  }
};

const sendTestEmail = async (req,res) => {
    const to = "rohit.thakur@netscapelabs.com"
    const subject = "Adi test email";
    const html = "OTP : 347892";
    try {
      const sender = {
        email: process.env.BREVO_SENDER_EMAIL,
        name: process.env.BREVO_SENDER_NAME,
      };
      console.log("sender", sender)
  
      const receivers = [{ email: to }];
  
      const response = await brevo.sendTransacEmail({
        sender,
        to: receivers,
        subject,
        htmlContent: html,
      });
  
      res.send(response?.messageId)
      console.log(`📧 Email sent to ${to} (Message ID: ${response?.messageId})`);
    } catch (error) {
      console.error("❌ Brevo send email error:", error.response?.body || error.message);
      return res.status(500).json({ error : "server error"})
      throw new Error("Failed to send email via Brevo");
    }
  };

module.exports = {
  sendEmail,
  sendTestEmail
};
