const mongoose = require('mongoose')

const pageSchema = new mongoose.Schema({

    name: String,
    slug: String,
    status: { type: Number, default: 1 },
    pageInfo: String

}, { versionKey: false, timestamps: true })


const page = mongoose.model('page', pageSchema, 'page')


module.exports = page