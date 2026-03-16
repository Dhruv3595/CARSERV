/**
 * SMS Service
 * Handles sending OTPs and other notifications via SMS.
 * Currently configured to log to console for development.
 */

const sendSMS = async (mobile, message) => {
    // In a real production environment, you would use a provider like Twilio, Fast2SMS, etc.
    // Example Twilio integration:
    // const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    // await client.messages.create({ body: message, from: process.env.TWILIO_PHONE_NUMBER, to: mobile });

    console.log(`\n📱 [SMS SERVICE] Sending to: ${mobile}`);
    console.log(`💬 Message: ${message}`);
    console.log(`-------------------------------------------\n`);

    // Simulate async operation
    return Promise.resolve({ success: true, message: 'SMS sent to console' });
};

/**
 * Send OTP via SMS
 */
const sendOTPSMS = async (mobile, otp) => {
    const message = `Your CarServ verification code is: ${otp}. Valid for 15 minutes.`;
    return sendSMS(mobile, message);
};

/**
 * Send Password via SMS
 */
const sendPasswordSMS = async (mobile, password) => {
    const message = `Your new CarServ password is: ${password}. Please login and change it immediately.`;
    return sendSMS(mobile, message);
};

module.exports = {
    sendSMS,
    sendOTPSMS,
    sendPasswordSMS
};
