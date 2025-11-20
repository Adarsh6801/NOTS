const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({

    questionCategoryData: {},
    title: String,
    subTitle: String,
    slug: String,

    questionOrder: Number,
    status: { type: Number, default: 1 },
    displayType: String,
    selectionType: String,
    parentQuestionSlugs: [],
    parentOption: String,
    hasParentDependency: Boolean,
    options: [{
        hasImage: { type: Boolean, default: false },
        name: String,
        score: Number,
        key: String,
        image: String,
        optionOrder: Number,
        isCompleted: Boolean
    }],

    thresholdCategory: String,
    thresholdSubCategory: String




}, { timestamps: true, versionKey: false })


const questions = mongoose.model('questions', questionSchema, 'questions')

module.exports = questions