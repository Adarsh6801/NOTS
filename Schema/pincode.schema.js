const mongoose = require('mongoose')


const pincodeSchema = new mongoose.Schema({
    code: String,
    name: String,
    type: String,
    slug: String,

    parent_id: { type: mongoose.Types.ObjectId },
    status: { type: Number, default: 1 }

}, { versionKey: false, timestamps: true })


const pincodes = mongoose.model('pincodes', pincodeSchema, 'pincodes')



module.exports = pincodes