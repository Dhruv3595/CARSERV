const { sendOTPSMS, sendPasswordSMS } = require('./services/smsService');

async function testSMS() {
    console.log('--- Testing SMS Service ---');
    
    await sendOTPSMS('9876543210', '123456');
    await sendPasswordSMS('9876543210', 'TempPass123');
    
    console.log('--- Test Complete ---');
}

testSMS();
