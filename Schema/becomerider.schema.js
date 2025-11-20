const mongoose = require('mongoose')


const becomeRiderSchema = new mongoose.Schema({
    companyName: String,
    name: String,
    email: String,
    phone: String,
    altPhone: String,
    address: String,
    district: String,
    experience: Number,
    state: String,
    status: { type: Number, default: 0 }




}, { versionKey: false, timestamps: true })

const becomeRider = mongoose.model('becomeRider', becomeRiderSchema, 'becomeRider')


module.exports = becomeRider