const {
    cityList,
    gadgetList,
    brandList,
    seriesList,
    variantList,
    userUpdate,
    addUpdateAddress,
    addressList,
    editAdress,
    deleteAdress,
    editUser,
    questionsList,
    addCart,
    cartList,
    faqList,
    deleteCart,
    pincodeList,
    answeredList,
    evaluationSummary,
    getProfile,
    updateAnswers,
    bookOrder,
    applyCoupon,
    cancelOrder,
    bookingList,
    bookingView,
    deleteUser,
    generateOrderInvoice,
    dashboard,
    pickUpList,
    viewPickUp,
    completePickUp,
    FailOrder,
    reSchedule,
    reQuoteOrder,
    returnOrder,
    retriveOrder,
    getPages
} = require('../Controller/Mobile/mobile.js');
const { processImages, commonUpload } = require('../Middleware/multer.js');



module.exports = async (app, passport, io) => {

    const { check, body, validationResult, sanitizeBody } = require('express-validator');
    const CONFIG = require('../Config/configServer.js')

    const { mobileOtp, newmobileOtp, verifyOtp, mobileUserRegister, riderloginOtp, newriderloginOtp,
        riderverifyOtp, checkForceUpdate } = require('../Controller/Authentication/mobileAuthentication.js')


    app.post('/mobile/checkForceUpdate', checkForceUpdate)

    app.post('/mobile/sendOtp', mobileOtp)
    app.post('/v1/mobile/sendOtp', newmobileOtp)
    app.post('/mobile/verifyOtp', verifyOtp)

    app.post('/mobile/userRegister', mobileUserRegister)
    app.post('/mobile/cityList', cityList)
    app.post('/mobile/pincode', pincodeList)
    app.post('/mobile/gadgetList', gadgetList)
    app.post('/mobile/brandList', brandList)
    app.post('/mobile/seriesList', seriesList)
    app.post('/mobile/variantList', variantList)

    app.post('/mobile/userUpdate', userUpdate)
    app.post('/mobile/editUser', editUser)
    app.post('/mobile/addUpdateAddress', addUpdateAddress)
    app.post('/mobile/addressList', addressList)

    app.post('/mobile/editAdress', editAdress)
    app.post('/mobile/deleteAdress', deleteAdress)

    app.post('/mobile/questionsList', questionsList) // not in use
    app.post('/mobile/answeredList', answeredList)
    app.post('/mobile/updateAnswers', updateAnswers)

    app.post('/mobile/evaluationSummary', evaluationSummary)

    app.post('/mobile/addCart', addCart)
    app.post('/mobile/cartList', cartList)
    app.post('/mobile/faqList', faqList)
    app.post('/mobile/deleteCart', deleteCart)

    app.post('/mobile/applyCoupon', applyCoupon)
    app.post('/mobile/bookOrder', bookOrder)
    app.post('/mobile/cancelOrder', cancelOrder)
    app.post('/mobile/bookingList', bookingList)
    app.post('/mobile/bookingView', bookingView)
    app.get('/mobile/deleteUser', deleteUser)





    // rider apis


    // rider login


    app.post('/mobile/rider/sendOtp', riderloginOtp)
    app.post('/v1/mobile/rider/sendOtp', newriderloginOtp)
    app.post('/mobile/rider/verifyOtp', riderverifyOtp)
    app.post('/mobile/rider/getProfile', getProfile)

    // Invoice


    app.get('/mobile/order/getInvoice', generateOrderInvoice)





    app.post('/mobile/rider/dashboard', dashboard)
    app.post('/mobile/rider/pickUpList', pickUpList)
    app.post('/mobile/rider/viewPickUp', viewPickUp)
    app.post('/mobile/rider/completePickUp', commonUpload(CONFIG.adminImage).any(), processImages, completePickUp)
    app.post('/mobile/rider/FailOrder', FailOrder)
    app.post('/mobile/rider/reSchedule', reSchedule)
    app.post('/mobile/reQuoteOrder', reQuoteOrder)
    app.post('/mobile/returnOrder', returnOrder)
    app.post('/mobile/retriveOrder', retriveOrder)


    app.post('/mobile/pages', getPages)






}