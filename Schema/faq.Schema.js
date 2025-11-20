// const { Type } = require('@aws-sdk/client-s3')
const mongoose = require('mongoose')


const faqSchema = new mongoose.Schema({
    question: String,
    answer: String,
    status: { type: Number, default: 1 }

}, { timestamps: true, versionKey: false })


const faq = mongoose.model('faq', faqSchema, 'faq')


module.exports = faq