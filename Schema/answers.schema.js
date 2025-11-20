const mongoose = require('mongoose')


const answersSchema = new mongoose.Schema({

    userId: { type: mongoose.Types.ObjectId },
    gadgetSlug: String,
    variantSlug: String,
    completedQuestionCategories: { type: Number, default: 0 },
    totalValueToReduce: Number,
    answered: [],
    isAllQuestionAnwered: { type: Boolean, default: false },
    tempUserKey: String,
    thresholdCategory: String,
    thresholdSubCategory: String,
    status: { type: Number, default: 1 }
}, { timestamps: true, versionKey: false })



const answers = mongoose.model('answers', answersSchema, 'answers')

module.exports = answers