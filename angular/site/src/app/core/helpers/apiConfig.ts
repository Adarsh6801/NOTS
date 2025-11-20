export const Apiconfig = {
  // Auth 
  sendotp: {
    method: 'POST',
    url: '/v1/site/sendOtp',
  },
  verifyOtp: {
    method: 'POST',
    url: '/site/verifyOtp',
  },
  userRegister: {
    method: 'POST',
    url: '/site/userRegister',
  },

  // User Profile
  getUser: {
    method: 'POST',
    url: '/site/editUser',
  },
  updateUser: {
    method: 'POST',
    url: '/site/userUpdate',
  },
  updateUserLocation: {
    method: 'POST',
    url: '/site/update-location',
  },


  // Address
  getAddressList: {
    method: 'POST',
    url: '/site/addressList',
  },
  updateAddress: {
    method: 'POST',
    url: '/site/addUpdateAddress',
  },
  getAddress: {
    method: 'POST',
    url: '/site/editAdress',
  },
  deleteAddress: {
    method: 'POST',
    url: '/site/deleteAdress',
  },

  //Location 
  getCityList: {
    method: 'POST',
    url: '/site/cityList',
  },
  getPincode: {
    method: 'POST',
    url: '/site/pincode',
  },


  //Products
  getGadgetsList: {
    method: 'POST',
    url: '/site/gadgetList',
  },
  getFAQList: {
    method: 'POST',
    url: '/mobile/faqList',
  },
  getBrandList: {
    method: 'POST',
    url: '/site/brandList',
  },
  getSereiesList: {
    method: 'POST',
    url: '/site/seriesList',
  },
  getVarientList: {
    method: 'POST',
    url: '/site/variantList',
  },
  getModelSearch: {
    method: 'POST',
    url: '/site/modelSearch',
  },


  // Question and answers
  getQuestionList: {
    method: 'POST',
    url: '/site/questionsList',
  },
  getAnsweredList: {
    method: 'POST',
    url: '/site/answeredList',
  },
  getEvalutionSummary: {
    method: 'POST',
    url: '/site/evaluationSummary',
  },
  updateAnswer: {
    method: 'POST',
    url: '/site/updateAnswers',
  },
  getAnswerEvaluation: {
    method: 'POST',
    url: '/site/get-answers-evaluation',
  },

  //coupon
  appalyCoupon: {
    method: 'POST',
    url: '/site/applyCoupon',
  },


  //cart
  addToCart: {
    method: 'POST',
    url: '/site/addCart',
  },
  cartList: {
    method: 'POST',
    url: '/site/cartList',
  },
  delteCart: {
    method: 'POST',
    url: '/site/deleteCart',
  },

  //orders

  orderList: {
    method: 'POST',
    url: '/site/bookingList',
  },
  bookOrder: {
    method: 'POST',
    url: '/site/bookOrder',
  },
  cancelOrder: {
    method: 'POST',
    url: '/site/cancelOrder',
  },
  reSchedule: {
    method: 'POST',
    url: '/site/reSchedule',
  },



  invoiceDownload: {
    method: 'GET',
    url: '/site/order/getInvoice',
  },

  //become a pratner

  becomeAPartner: {
    method: 'POST',
    url: '/admin/addBecomePartner',
  },

  // become a rider
  becomeARider: {
    method: 'POST',
    url: '/admin/addUpdateBecomeARider',
  },



} as const;