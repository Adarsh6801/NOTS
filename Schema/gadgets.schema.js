
const mongoose = require('mongoose')


const gadgetSchema = new mongoose.Schema({

    gadgetName: String,
    status: { type: Number, default: 1 },
    slug: String,
    gadgetImage: String,
    refNo: Number,

    brands: []




}, { timestamps: true, versionKey: false })


const gadgets = mongoose.model('gadgets', gadgetSchema, 'gadgets')


module.exports = gadgets