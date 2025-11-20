const mongoose = require('mongoose')

const brandSchema = new mongoose.Schema({

    brandName: String,
    // gadgetId: { type: mongoose.Types.ObjectId },
    status: { type: Number, default: 1 },
    // gadgetData: {},
    brandImage: String,
    slug: String,
    refNo: Number



}, { timestamps: true, versionKey: false })


const brands = mongoose.model('brands', brandSchema, 'brands')


module.exports = brands