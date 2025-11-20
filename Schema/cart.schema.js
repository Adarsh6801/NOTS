const mongoose = require('mongoose')

const cartSchema = new mongoose.Schema({

    userId: { type: mongoose.Types.ObjectId },
    // modelId: { types: mongoose.Types.ObjectId },
    // gadgetId: { types: mongoose.Types.ObjectId },
    model: {},
    variant: {},
    status: { type: Number, default: 1 },
    message: String,
    // expireAt: { type: Date, default: () => new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), expires: 0 }
}, { timestamps: true, versionKey: false })

const cart = mongoose.model('cart', cartSchema, 'cart')


module.exports = cart