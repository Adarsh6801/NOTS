const mongoose = require('mongoose')
const partnerSchema = new mongoose.Schema({
    companyName: String,
    name: String,
    email: String,
    phone: String,
    state: String,
    district: String,
    comments: String,
    status: { type: Number, default: 0 }

}, { versionKey: false, timestamps: true })

const partnerForms = mongoose.model('partnerForms', partnerSchema, 'partnerForms')


module.exports = partnerForms