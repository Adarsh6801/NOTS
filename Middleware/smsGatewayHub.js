// var db = require('../controller/adaptor/mongodb.js');

const axios = require('axios');
const moment = require('moment');



//--------------------------------------------------SMS GATEWAY HUB--------------------------------------------------
async function smsgatewayHub(to, from, otp) {
    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        // const text = `Your OTP for mobile verification is ${otp} for Cashipe. Do not share this code with anyone.`;
        const text = `Your OTP for logging in to Cashipe is ${otp}. Please do not share this code with anyone. For more info, visit: www.cashipe.com`;

        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}


//--------------------------------------------------SMS GATEWAY HUB Order Confirmation--------------------------------------------------
async function smsgatewayHubOrderConfirmation(to, order_id, pickupDate, pickupTime) {
    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        const formatted = moment(pickupDate).format('dddd, MMMM D, YYYY');
        console.log(formatted);
        // const text = `${otp} is the OTP to log in to your Parry Foods Account. \\n Please Do not share this OTP with anyone.`;
        // const text = `Dear ${name}, Your order (ID: ${order_id}) is confirmed. You'll receive the tracking details once your order is shipped. Thank you for shopping with Cashipe`;
        // const text = `Thanks for using Cashipe! We’ve scheduled your order ${order_id} for pickup on ${formatted}, from ${pickupTime}. Visit: www.cashipe.com`;
        const text = `Thanks for using Cashipe! We have scheduled your order ${order_id} for pickup on ${formatted}, from ${pickupTime}. Visit: www.cashipe.com`;


        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}


async function smsgatewayHubCancelRequest(to) {
    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        // const text = `${otp} is the OTP to log in to your Parry Foods Account. \\n Please Do not share this OTP with anyone.`;
        const text = `Dear Customer, Your cancellation request has been received. Our team will review it and get in touch with you shortly. Visit: www.cashipe.com`;


        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}

async function smsgatewayHubPendingOrder(to, order_id) {
    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        // const text = `${otp} is the OTP to log in to your Parry Foods Account. \\n Please Do not share this OTP with anyone.`;
        const text = `Dear Customer, Your order ${order_id} is still pending in your cart.Please Complete your order at www.cashipe.com`;


        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}

async function smsgatewayHubOrderFailed(to, order_id) {
    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        // const text = `${otp} is the OTP to log in to your Parry Foods Account. \\n Please Do not share this OTP with anyone.`;
        const text = `Dear Customer, We regret to inform you that your order ${order_id} on Cashipe has failed. Please contact support for further assistance: www.cashipe.com`;


        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}

async function smsgatewayHubPaymentStatus(to, order_id, amount) {

    console.log(to, order_id, amount)

    try {
        // const settings = await db.GetOneDocument('settings', { alias: 'sms' }, {}, {});
        // const smsgatewayHub = settings.doc.settings.smsgatewayhub;
        const smsgatewayHub = {
            apikey: "YAvEJgfFm0Wx60xiZNDBEA",
            sender: "CSHIPE",
            channel: "2"
        }
        const url = 'https://www.smsgatewayhub.com/api/mt/SendSMS';
        const apiKey = smsgatewayHub.apikey;
        const senderId = smsgatewayHub.sender;
        const channel = smsgatewayHub.channel;
        const DCS = 0;
        const flashsms = 0;
        const phoneNumber = to;
        // const text = `${otp} is the OTP to log in to your Parry Foods Account. \\n Please Do not share this OTP with anyone.`;
        // const text = `Dear Customer, We regret to inform you that your order ${order_id} on Cashipe has failed. Please contact support for further assistance: www.cashipe.com`;
        const text = `Your payment of ₹${amount} for order ${order_id} has been successfully processed. Thank you for choosing Cashipe. Visit: www.cashipe.com`;



        try {
            const response = await axios.post(url, null, {
                params: {
                    APIKey: apiKey,
                    senderid: senderId,
                    channel: channel,
                    DCS: DCS,
                    flashsms: flashsms,
                    number: phoneNumber,
                    text: text
                }
            });

            return response.data;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    } catch (error) {
        console.log(error, 'ERROR');
    }
}

module.exports = {
    "smsgatewayHub": smsgatewayHub,
    "smsgatewayHubCancelRequest": smsgatewayHubCancelRequest,
    "smsgatewayHubPendingOrder": smsgatewayHubPendingOrder,
    "smsgatewayHubPaymentStatus": smsgatewayHubPaymentStatus,
    "smsgatewayHubOrderFailed": smsgatewayHubOrderFailed,
    "smsgatewayHubOrderConfirmation": smsgatewayHubOrderConfirmation

};