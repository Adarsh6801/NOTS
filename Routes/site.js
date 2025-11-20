const { mobileOtp, newmobileOtp, verifyOtp, siteUserRegister } = require("../Controller/Authentication/siteAuthentication");
const { cityList, pincodeList } = require("../Controller/Site/location.js");
const { applyCoupon, addCart, cartList, deleteCart, bookOrder, cancelOrder, bookingList, bookingView, generateOrderInvoice, reSchedule } = require("../Controller/Site/orderAndCoupons.js");
const { gadgetList, brandList, seriesList, variantList, searchModels } = require("../Controller/Site/products.js");
const { questionsList, answeredList, evaluationSummary, updateAnswers, getAnswersDetails } = require("../Controller/Site/qustions.js");
const { generateSitemap } = require("../Controller/Site/siteMap.js");
const { editUser, userUpdate, addUpdateAddress, addressList, editAdress, deleteAdress, updateUserLocation } = require("../Controller/Site/user.js");
const { commonUpload, processSingleImage } = require("../Middleware/multer.js");




module.exports = async (app, passport, io) => {

    const { check, body, validationResult, sanitizeBody } = require('express-validator');
    const CONFIG = require('../Config/configServer.js')

    //auth
    app.post('/site/sendOtp', mobileOtp)
    app.post('/v1/site/sendOtp', newmobileOtp)
    app.post('/site/verifyOtp', verifyOtp)
    app.post('/site/userRegister', siteUserRegister)

    app.post('/site/update-location', updateUserLocation);

    // User Profile
    app.post('/site/userUpdate', commonUpload().single('image'), processSingleImage, userUpdate)
    app.post('/site/editUser', editUser)
    app.post('/site/addUpdateAddress', addUpdateAddress)
    app.post('/site/addressList', addressList)
    app.post('/site/editAdress', editAdress)
    app.post('/site/deleteAdress', deleteAdress)


    //location 
    app.post('/site/cityList', cityList)
    app.post('/site/pincode', pincodeList)


    //products
    app.post('/site/gadgetList', gadgetList)
    app.post('/site/brandList', brandList)
    app.post('/site/seriesList', seriesList)
    app.post('/site/modelSearch', searchModels)
    app.post('/site/variantList', variantList)


    //qustions and answers
    app.post('/site/questionsList', questionsList)
    app.post('/site/answeredList', answeredList)
    app.post('/site/evaluationSummary', evaluationSummary)
    app.post('/site/updateAnswers', updateAnswers)
    app.post('/site/get-answers-evaluation', getAnswersDetails)


    //coupon
    app.post('/site/applyCoupon', applyCoupon)


    //cart
    app.post('/site/addCart', addCart)
    app.post('/site/cartList', cartList)
    app.post('/site/deleteCart', deleteCart)

    //book && order

    app.post('/site/bookOrder', bookOrder)
    app.post('/site/cancelOrder', cancelOrder)
    app.post('/site/bookingList', bookingList)
    app.post('/site/bookingView', bookingView)
    app.post('/site/reSchedule', reSchedule)


    // Invoice
    app.get('/site/order/getInvoice', generateOrderInvoice)


    app.get('/sitemap.xml', generateSitemap);



}