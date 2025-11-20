const mongoose = require('mongoose')


const addressSchema = new mongoose.Schema({
    userId: { type: mongoose.Types.ObjectId },
    firstName: String,
    lastName: String,
    pincode: Number,
    locality: String,
    addressArea: String,
    city: String,
    state: String,
    mobNumber: {
        code: String,
        number: Number
    },
    altMobNumber: {
        code: String,
        number: Number
    }


}, { timestamps: true, versionKey: false })



const address = mongoose.model('address', addressSchema, 'address')


module.exports = address