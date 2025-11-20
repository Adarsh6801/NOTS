const mongoose = require('mongoose')

const questionCategorySchema = new mongoose.Schema({

    title: String,
    slug: String,
    status: { type: Number, default: 1 },
    // questionCategoryValue: Number,
    subTitle: String,
    gadgetId: { type: mongoose.Types.ObjectId },
    gadgetSlug: String,
    questionCatOrder: Number


}, { timestamps: true, versionKey: false })


const questionCategory = mongoose.model('questionCategory', questionCategorySchema, 'questionCategory')

module.exports = questionCategory