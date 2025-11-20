const mongoose = require('mongoose')


const orderSchema = new mongoose.Schema({

    orderId: String,
    status: { type: Number, default: 1 },
    hasRiderAssigned: { type: Boolean, default: false },
    riderId: { type: mongoose.Types.ObjectId },
    userId: { type: mongoose.Types.ObjectId },
    variant: {},
    pickUpAddress: {},
    pickUpDate: String,
    pickUpSlot: String,
    canceledMessage: String,
    cancelledComments: String,
    cancelledReason: String,
    evaluatedValue: Number,
    answeredId: { type: mongoose.Types.ObjectId },
    summary: [],
    customerDetails: {
        idProofFront: String,
        idProofBack: String,
        idProofFrontOptional: String,
        idProofBackOptional: String,
        bill: String
    },
    deviceDetails: {
        top: String,
        bottom: String,
        left: String,
        right: String,
        front: String,
        back: String
    },
    signature: String,
    paidAmount: String,
    IMEI_Number: {
        first: String,
        second: String,
    },
    history: [
        {
            message: String,
            status: Number,   //  it should be same as the status of order
            Date: String,
            time: String,
            orderAmount: Number,
            riderName: String,
            adjustment: Number,
            requoteAmount: Number,
            slot: String,
            amountPaid: Number
        }
    ],
    failedReason: String,
    customerExpectationAmount: Number,
    failedComments: String,
    hasRequoted: { type: Boolean, default: false },
    adjustment: Number,
    returnedData: {
        returnReason: { type: String, default: '-' },
        returnBy: String, //either admin or rider
        returnedByName: String,
        returnedById: { type: mongoose.Types.ObjectId }

    },
    retrivedData: {
        retriveReason: String,
        retriveBy: String, //either admin or rider
        retriveByName: String,
        retriveById: { type: mongoose.Types.ObjectId }

    },
    isCouponApplied: Boolean,
    couponName: String,
    couponCode: String,
    couponAmount: Number,
    isRescheduled: Boolean,
    orderedthrough: String,

}, { timestamps: true, versionKey: false })



const orders = mongoose.model('orders', orderSchema, 'orders')


module.exports = orders



/*
 order status for users

 status  Descriptions

 1       Booked Sucessfully or pending
 2       Rider assigned successfully or pending
 
 6       order cancelled successfully by user
 7       completed order =>  rider took the product from user and paid
 8       order Failed successfully by Rider
 9       order returned successfully


 

*/