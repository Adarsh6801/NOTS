const mongoose = require('mongoose')


const pincodeNewSchema = new mongoose.Schema({

    code: String,
    name: String,
    type: String,
    slug: String,
    status: { type: Number, default: 1 },
    parent_id: { type: mongoose.Types.ObjectId },
    status: { type: Number, default: 1 }

}, { timestamps: true, versionKey: false })


const pincodesNew = mongoose.model('pincodesNew', pincodeNewSchema, 'pincodesNew')



module.exports = pincodesNew