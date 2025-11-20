const mongoose = require('mongoose')

const citySchema = new mongoose.Schema({

    cityName: String,

    status: { type: Number, default: 1 },
    cityImage: String,
    citySlug: String,
    sortOrder: Number,

}, { timestamps: true, versionKey: false })



const city = mongoose.model('city', citySchema, 'city')


module.exports = city