
const { addGadgets, editGadget, getOneGadget, gadgetList, cityList, progadgetList } = require('../Controller/Admin/gadgets')
const { getGeneralSettings, addCity } = require('../Controller/Admin/settings')

const { addBrands, brandList, probrandList } = require('../Controller/Admin/brands');
const { getAdminList, deleteAdmin, updateAdminStatus, saveAdmin, getAdminEdit, editAdminProfile } = require('../Controller/Admin/administrators');

const { addEditRider, getRider, getRiderList, deleteRider, updateStatus } = require('../Controller/Admin/rider');
const { getPincode, getDistrict, getState } = require('../Controller/Admin/location')

const { commonUpload, processImages, uploadExcelFile } = require('../Middleware/multer')
const { addSeries, seriesList, variantList, thresholdList, updateThresHold, updateCitySortOrder, updateScreenType, getModelAndos, faqQuesttion, updateVariants } = require('../Controller/Admin/series')
const CONFIG = require('../Config/configServer')
const { addmodel } = require('../Controller/Admin/model')

const { addPicodes, addQuestionsData, addLaptopData, addaddImagesQuestions, insertQuestionData, addPincodes, addQuestionsFile, updateNewData, updateMinMaxValue, updateWarrantyData, updatethresholdcatAndSubcat, updateAvailablePinoce, addVariatDataManually, findMissinVariants, addVariant, addSeriesModelQuery, addAllData, addUpdateQuestionCategories, editQuestionCategories, deleteQuestionCategories, addUpateQuestions } = require('../Controller/Admin/questions');

const { addUser, getUserList, deleteUsers, userDetail, userOrders, userPickupAddress } = require('../Controller/Admin/users')

const { ordersList, viewOrders, getPincodeRiders, assgnRider, returnOrder, incompleteOrder, updateAnswers, reSchedule, bookOrder, cartDeatial, FailOrder, reQuoteOrder, answeredList, retriveOrder, pincodeListAll } = require('../Controller/Admin/orders')

const { saveCoupon, getCouponList, couponDelete, getCoupon, dashBoardCoount } = require('../Controller/Admin/coupon')

const { authMiddleware } = require('../Middleware/admin/authMiddleware')


const { productPriceList } = require('../Controller/Admin/productPrice')
const { addUpdateBecomePartner, becomePartnerList, becomeRiderList, addUpdateBecomeARider, updateSmsConfig } = require('../Controller/Admin/sellerAndPartner')
module.exports = async (app, passport, io) => {

    // admin

    app.post('/admin/dashbordCount', dashBoardCoount)

    // gadgets

    app.post('/admin/addGadgets', commonUpload(CONFIG.gadgetImage).any(), processImages, addGadgets)
    app.post('/admin/editGadget', commonUpload(CONFIG.gadgetImage).any(), processImages, editGadget)
    app.post('/admin/getOneGadget', getOneGadget)

    //brands
    app.post('/admin/addBrands', commonUpload(CONFIG.brandImage).any(), processImages, addBrands)

    // administrator

    app.post('/admin/getAdminList', getAdminList);
    app.post('/admin/saveAdmin', saveAdmin);
    app.post('/admin/getAdminEdit', getAdminEdit);
    app.post('/admin/deleteAdmin', deleteAdmin);
    app.post('/admin/updateAdminStatus', updateAdminStatus);

    // Rider
    app.post('/admin/addEditRider', commonUpload(CONFIG.brandImage).any(), processImages, addEditRider)
    app.post('/admin/getRider', getRider)
    app.post('/admin/getRiderList', getRiderList)
    app.post('/admin/deleteRider', deleteRider)
    app.post('/admin/updateStatus', updateStatus)

    // Users
    app.post('/admin/addEditUser', commonUpload(CONFIG.userImage).any(), processImages, addUser)
    app.post('/admin/getUsersList', getUserList)
    app.post('/admin/deleteUser', deleteUsers)
    app.post('/admin/detailUser', userDetail)
    app.post('/admin/userOrders', userOrders)
    app.post('/admin/userAddresses', userPickupAddress)




    //orders
    app.post('/admin/ordersList', ordersList)
    app.post('/admin/viewOrders', viewOrders)
    app.post('/admin/getPincodeRiders', getPincodeRiders)
    app.post('/admin/assgnRider', assgnRider)
    app.post('/admin/retriveOrder', retriveOrder)
    app.post('/admin/returnOrder', returnOrder)
    app.post('/admin/incompleteOrder', incompleteOrder)
    app.post('/admin/answeredList', answeredList)
    app.post('/admin/updateAnswers', updateAnswers)
    app.post('/admin/reQuoteOrder', reQuoteOrder)
    app.post('/admin/FailOrder', FailOrder)
    app.post('/admin/reSchedule', reSchedule)
    app.post('/admin/cartDeatial', cartDeatial)
    app.post('/admin/bookOrder', bookOrder)


    // location
    app.post('/admin/getPincode', getPincode)
    app.post('/admin/getDistrict', getDistrict)
    app.post('/admin/getState', getState)



    // series 

    app.post('/admin/addSeries', addSeries)
    app.post('/admin/addModel', commonUpload(CONFIG.modelImage).any(), processImages, addmodel)

    // Settings management


    app.get('/settings/general', getGeneralSettings)

    // cites and location


    app.post('/admin/addCities', addCity)



    // questions

    app.post('/admin/addUpdateQuestionCategories', addUpdateQuestionCategories)
    app.post('/admin/editQuestionCategories', editQuestionCategories)
    app.post('/admin/deleteQuestionCategories', deleteQuestionCategories)
    app.post('/admin/addUpateQuestions', addUpateQuestions)


    // add file data query

    app.post('/admin/addQuery', addAllData)
    app.post('/admin/addSeriesModelQuery', addSeriesModelQuery)
    app.post('/admin/addVariant', addVariant)
    app.post('/admin/findMissinVariants', findMissinVariants)
    app.post('/admin/addVariatDataManually', addVariatDataManually)
    app.post('/admin/addPicodes', addPicodes)
    app.post('/admin/addQuestionsFile', uploadExcelFile().single('excelFile'), addQuestionsFile)
    app.post('/admin/updateAvailablePinoce', uploadExcelFile().single('excelFile'), updateAvailablePinoce)
    app.post('/admin/updatethresholdcatAndSubcat', uploadExcelFile().single('excelFile'), updatethresholdcatAndSubcat)
    app.post('/admin/updateWarrantyData', uploadExcelFile().single('excelFile'), updateWarrantyData)
    app.post('/admin/updateMinMaxValue', uploadExcelFile().single('excelFile'), updateMinMaxValue)
    app.post('/admin/updateNewData', uploadExcelFile().single('excelFile'), updateNewData)
    app.post('/admin/addQuestionsData', addQuestionsData)
    app.post('/admin/addLaptopData', addLaptopData)
    app.post('/admin/addImages', addaddImagesQuestions)
    app.post('/admin/insertQuestionData', insertQuestionData)
    app.post('/admin/addPincodes', addPincodes)


    app.post('/admin/coupon/save', saveCoupon)
    app.post('/admin/coupon/list', getCouponList)
    app.post('/admin/coupon/couponDelete', couponDelete)
    app.post('/admin/coupon/getCoupon', getCoupon)


    app.post('/admin/editAdminProfile', commonUpload(CONFIG.adminImage).any(), processImages, editAdminProfile)


    //product price

    app.post('/admin/gadgetList', gadgetList)
    app.post('/admin/cityList', cityList)
    app.post('/admin/pincodeList', pincodeListAll)
    app.post('/admin/brandList', brandList)
    app.post('/admin/seriesList', seriesList)
    app.post('/admin/variantList', variantList)
    app.post('/admin/updateVariant', updateVariants)
    app.post('/admin/thresholdList', thresholdList)
    app.post('/admin/updateThresHold', updateThresHold)
    app.post('/admin/updateCitySortOrder', updateCitySortOrder)
    app.post('/admin/updateScreenType', updateScreenType)
    app.post('/admin/getModelAndos', getModelAndos)
    app.post('/admin/faqQuesttion', faqQuesttion)
    app.post('/admin/addBecomePartner', addUpdateBecomePartner)
    app.post('/admin/becomePartnerList', becomePartnerList)
    app.post('/admin/addUpdateBecomeARider', addUpdateBecomeARider)
    app.post('/admin/becomeRiderList', becomeRiderList)

    app.post('/admin/updateSmsConfig', updateSmsConfig)


    // products api
    app.post('/admin/products/gadgetList', progadgetList)
    app.post('/admin/products/brandList', probrandList)
    // app.post('/admin/updateAvailablePinoce', updateAvailablePinoce)








}