const mongoose = require('mongoose')
const { getOneDocument } = require('../Model/dbQuery')

const riderSchema = new mongoose.Schema({

    riderName: { type: String },
    phoneNumber: {
        code: String,
        number: Number
    },
    stateName: { type: String },
    stateId: { type: mongoose.Types.ObjectId },
    districtName: [],
    districtId: [],
    pincodesName: { type: Array },
    pincodesId: { type: Array },
    pincode: { type: Array },
    riderProfileImg: { type: String },
    otp: {
        otp: String,
        otpVerified: { type: Number, default: 0 },
        otpTime: Date
    },
    status: { type: Number, default: 1 },


}, { timestamps: true, versionKey: false })


const rider = mongoose.model('rider', riderSchema, 'rider')


const addSampleRider = async () => {

    const checkRider = await rider.findOne({ status: 1 })

    if (checkRider && checkRider._id) {

    } else {

        const createRider = await rider.create({
            riderName: 'RiderPrabu',
            phoneNumber: {
                code: '+91',
                number: 9092586016
            },
            state: 'Tamil Nadu',
            stateId: new mongoose.Types.ObjectId('676ce9395e69cbff26ef1be6'),
            district: 'Tiruvannamalai',
            districtId: new mongoose.Types.ObjectId('676d0d29f73eb7fb66369ce5'),
            picodeId: new mongoose.Types.ObjectId('676d0d72f73eb7fb6636b4f1'),
            pincode: ['606706'],
            // riderProfileImg: { type: String },

        })

    }
}
addSampleRider()
module.exports = rider