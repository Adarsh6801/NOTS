const mongoose = require('mongoose')


const stateSchema = new mongoose.Schema({
    code: String,
    parent_id: { type: mongoose.Types.ObjectId },
    type: String,
    cityImage: String,
    name: String,
    sortOrder: Number,
    status: { type: Number, default: 1 }
}, { timestamps: true, versionKey: false })


const state = mongoose.model('state', stateSchema, 'state')


module.exports = state