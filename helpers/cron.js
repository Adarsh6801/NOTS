const cron = require('node-cron');

const { getOneDocument, Count, updateOneDocument, updateAllDocument, getDocument } = require('../Model/dbQuery');
const cart = require('../Schema/cart.schema');
const users = require('../Schema/users.schema');
const { smsgatewayHubPendingOrder } = require('../Middleware/smsGatewayHub');
const { default: mongoose } = require('mongoose');





cron.schedule('0 0 0 * * *', async () => {
    // console.log('Cron job running at 1 PM every day:', new Date().toLocaleString());
    // Your code logic here

    const twentyDaysAgo = new Date();
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    let twodaysBeforeDocument = await updateAllDocument(cart, { updatedAt: { $lte: twentyDaysAgo } }, { status: 0, message: 'removed only for user' })


    // console.log(twodaysBeforeDocument)


});

cron.schedule('0 0 11 * * *', async () => {
    // console.log('Cron job running at 11 AM every day:', new Date().toLocaleString());
    // Your code logic here


    // sendMessageForPendingCart()


    // console.log(twodaysBeforeDocument)


});
cron.schedule('0 0 18 * * *', async () => {
    // console.log('Cron job running at 06 PM every day:', new Date().toLocaleString());
    // Your code logic here


    // sendMessageForPendingCart()


    // console.log(twodaysBeforeDocument)


});
// }


// module.exports = { cronJob }


async function sendMessageForPendingCart() {

    const getUsers = await getDocument(users, {})


    for (let i = 0; i < getUsers.result.length; i++) {

        console.log(getUsers.result[i]._id)


        const userCartFound = await getOneDocument(cart, { userId: new mongoose.Types.ObjectId(getUsers.result[i]._id) })


        console.log("comming", userCartFound.status)
        if (userCartFound && userCartFound.status == 1) {

            await smsgatewayHubPendingOrder(getUsers.result[i].phone.number, '')

        }


    }

}