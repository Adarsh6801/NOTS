const mongoose = require('mongoose')
const variantSchema = new mongoose.Schema(
    {
        modelData: {},
        seriesModelName: String,
        name: String,
        maxValue: Number,
        minValue: Number,
        variantSlug: String,
        isActive: Boolean,
        code: String

    }, { timestamps: true, versionKey: false }
)



const variant = mongoose.model('variant', variantSchema, 'variant')


module.exports = variant