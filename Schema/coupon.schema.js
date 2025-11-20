const mongoose = require('mongoose')

const couponSchema = new mongoose.Schema({
	name: String,
	code: { type: String, unique: true },
	description: String,
	discount_type: String,
	amount_percentage: Number,
	maxamount: Number,
	minamount: Number,
	amount: Number,
	coupon_type: String,
	city: String,
	// used_by: [{ user_id: String, number_of_time: Number }],
	usage: {
		total_coupons: Number,
		per_user: Number,
	},
	// valid_from: { type: Date, default: Date.now },
	// expiry_date: { type: Date, default: Date.now },
	status: { type: Number, default: 1 },
	// used: { type: Number, default: 0 },
	total: Number,
	image: String,
	img_name: String,
	img_path: String,
}, { timestamps: true, versionKey: false })

const coupon = mongoose.model('coupon', couponSchema, 'coupon')


module.exports = coupon