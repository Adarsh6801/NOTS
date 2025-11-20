const mongoose = require('mongoose')


const modelSchema = new mongoose.Schema({

    modelName: String,
    modelStatus: { type: Number, default: 1 },
    modelSlug: String,
    // gadgetId: { type: mongoose.Types.ObjectId },
    // brandId: { type: mongoose.Types.ObjectId },
    // seriesId: { type: mongoose.Types.ObjectId },
    // category: String,
    // subcategory: String,
    modelImage: String,
    gadgetData: {},
    brandData: {},
    code: String,
    seriesData: {},
    thresholdCategory: String,
    thresholdSubCategory: String,
    hasWarranty: Boolean



}, { timestamps: true, versionKey: false })


const model = mongoose.model('model', modelSchema, 'model')

module.exports = model
