const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,

    pincode: Number,
    pincodeId:  { type: mongoose.Types.ObjectId },
    pinCodeName: String,
    state: String,
    stateId:  { type: mongoose.Types.ObjectId },
    image: String,
    userName: String,
    phone: {
        code: String,
        number: Number
    },
    status: Number,
    altPhone: {
        altcode: String,
        altnumber: Number
    },
    email: String,
    otp: {
        otp: Number,
        otpVerfied: { type: Number, default: 0 },
        otpTime: Date
    },

    token: String,
    city: String,
    activity: {
        lastLogin: Date
    }

}, { timestamps: true, versionKey: false })

const users = mongoose.model('users', userSchema, 'users');


module.exports = users
