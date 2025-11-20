export const Apiconfig = {
    verifyOtp: {
        method: 'post',
        url: 'admin/verify-otp'
    },
    login: {
        method: 'post',
        url: 'v1/admin'
    },
    logout: {
        method: 'post',
        url: 'admin/logout'
    },
    // Admin
    appalyCoupon: {
        method: 'post',
        url: 'site/applyCoupon',
    },
    bookOrder: {
        method: 'post',
        url: 'admin/bookOrder',
    },
    saveAdmin: {
        method: 'post',
        url: 'admin/saveAdmin'
    },
    deleteAdmin: {
        method: 'post',
        url: 'admin/deleteAdmin'
    },
    listAdmin: {
        method: 'post',
        url: 'admin/getAdminList'
    },
    adminEditProfile: {
        method: 'post',
        url: 'admin/editAdminProfile'
    },
    getAdminEdit: {
        method: 'post',
        url: 'admin/getAdminEdit'
    },
    checkPhoneNumber: {
        method: 'post',
        url: 'admin/editAdminProfile'
    },
    verifyEditOtp: {
        method: 'post',
        url: 'admin/editAdminProfile'
    },
    getState: {
        "url": "admin/getState",
        "method": "post"
    },
    getPincode: {
        "url": "admin/getPincode",
        "method": "post"
    },
    getDistrict: {
        "url": "admin/getDistrict",
        "method": "post"
    },
    addEditRider: {
        "url": "admin/addEditRider",
        "method": "post"
    },
    getRider: {
        "url": "admin/getRider",
        "method": "post"
    },
    getRiderList: {
        "url": "admin/getRiderList",
        "method": "post"
    },
    ordersList: {
        "url": "admin/ordersList",
        "method": "post"
    },
    // User
    saveUser: {
        method: 'post',
        url: 'admin/addEditUser'
    },
    listUser: {
        method: 'post',
        url: 'admin/getUsersList'
    },
    deleteUser: {
        method: 'post',
        url: 'admin/deleteUser'
    },
    deleteRider: {
        method: 'post',
        url: 'admin/deleteRider'
    },
    userDetail: {
        method: 'post',
        url: 'admin/detailUser'
    },
    userOrders: {
        method: 'post',
        url: 'admin/userOrders'
    },
    userPickups: {
        method: 'post',
        url: 'admin/userAddresses'
    },


    orderDetails: {
        method: 'post',
        url: "admin/viewOrders"

    },
    cartDeatial: {
        method: 'post',
        url: "admin/cartDeatial"

    },
    FailOrder: {
        method: 'post',
        url: "admin/FailOrder"

    },
    reSchedule: {
        method: 'post',
        url: "admin/reSchedule"

    },
    getPincodeRiders: {
        method: 'post',
        url: "admin/getPincodeRiders"

    },
    assgnRider: {
        method: 'post',
        url: "admin/assgnRider"

    },
    invoiceDownload: {
        method: 'get',
        url: "mobile/order/getInvoice"

    },

    // coupon
    couponSave: {
        method: 'post',
        url: "admin/coupon/save"

    },
    couponList: {
        method: 'post',
        url: "admin/coupon/list"

    },
    couponDelete: {
        method: 'post',
        url: "admin/coupon/couponDelete"

    },
    getCoupon: {
        method: 'post',
        url: "admin/coupon/getCoupon"

    },
    dashBoardCount: {
        method: 'post',
        url: "admin/dashbordCount"

    },
    incompleteOrder: {
        method: 'post',
        url: "admin/incompleteOrder"

    },
    returnOrder: {
        method: 'post',
        url: "admin/returnOrder"

    },
    retriveOrder: {
        method: 'post',
        url: "admin/retriveOrder"

    },
    answeredList: {
        method: 'post',
        url: "admin/answeredList"

    },
    siteansweredList: {
        method: 'post',
        url: "site/answeredList"

    },
    updateAnswers: {
        method: 'post',
        url: "admin/updateAnswers"

    },
    getEvalutionSummary: {
        method: 'post',
        url: 'site/evaluationSummary',
    },
    // updateAnswer: {
    //     method: 'post',
    //     url: 'site/updateAnswers',
    // },
    gadgetLists: {
        method: 'post',
        url: "admin/gadgetList"

    },
    cityLists: {
        method: 'post',
        url: "admin/cityList"

    },
    pincodeLists: {
        method: 'post',
        url: "admin/pincodeList"

    },
    updateThresHold: {
        method: 'post',
        url: "admin/updateThresHold"

    },
    seriesList: {
        method: 'post',
        url: "admin/seriesList"

    },
    variantList: {
        method: 'post',
        url: "admin/variantList"

    },
    updateVariant: {
        method: 'post',
        url: "admin/updateVariant"

    },
    brandList: {
        method: 'post',
        url: "admin/brandList"

    },
    thresholdList: {
        method: 'post',
        url: "admin/thresholdList"

    },
    completePickUp: {
        method: 'post',
        url: "mobile/rider/completePickUp"

    },
    becomePartnerList: {
        method: 'post',
        url: "admin/becomePartnerList"

    },
    becomeRiderList: {
        method: 'post',
        url: "admin/becomeRiderList"

    },
    addBecomePartner: {
        method: 'post',
        url: "admin/addBecomePartner"

    },
    addUpdateBecomeARider: {
        method: 'post',
        url: "admin/addUpdateBecomeARider"

    },
    updateSmsConfig: {
        method: 'post',
        url: "admin/updateSmsConfig"

    },
    getGeneral: {
        method: 'get',
        url: "settings/general"

    },
    progadgetList: {
        method: 'post',
        url: "admin/products/gadgetList"
    },
    addGadget: {
        method: 'post',
        url: "admin/gadgetList"
    },
    editGadget: {
        method: 'post',
        url: "admin/editGadget"
    },
    getOneGadget: {
        method: 'post',
        url: "admin/getOneGadget"
    },
    probrandList: {
        method: 'post',
        url: "admin/products/brandList"
    }


}