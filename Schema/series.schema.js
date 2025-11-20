

const mongoose = require('mongoose')

const seriesSchema = new mongoose.Schema({

    seriesName: String,
    seriesStatus: { type: Number, default: 1 },
    seriesSlug: String,
    // gadgetId: { type: mongoose.Types.ObjectId },
    // brandId: { type: mongoose.Types.ObjectId },
    gadgetData: {},
    brandData: {},
    modelData: {},
    code: Number   // it was the reference number took from .json link or sql db



}, { timestamps: true, versionKey: false })


const series = mongoose.model('series', seriesSchema, 'series')


module.exports = series