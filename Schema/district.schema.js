const mongoose = require('mongoose')


const districtSchema = new mongoose.Schema({
    code: String,
    parent_id: { type: mongoose.Types.ObjectId },
    type: String,
    name: String,
    status: { type: Number, default: 1 }

}, { timestamps: true, versionKey: false })


const district = mongoose.model('district', districtSchema, 'district')


module.exports = district