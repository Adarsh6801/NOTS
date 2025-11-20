const mongoose = require('mongoose')
const bcrypt = require('bcrypt')


const adminSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    code: String,
    // otp: String,
    // otp_expire_time: Date,
    otp: { type: String },
    otp_expire_time: { type: Date },
    deviceInfo: [
        {
            jwt_token: String,
            date: Date,
        }
    ],
    status: { type: Number, default: 1 },
    privileges: [],
    activity: {
        last_login: { type: Date },
        last_logout: { type: Date }
    },
    role: String,

    password: String,
    uniqueId: String,
    userName: String,

},
    { timestamps: true, versionKey: false })


const admins = mongoose.model('admins', adminSchema, 'admins');
// mongoose.model('admins', adminSchema)


async function checkAdminDetails() {
    const checkAdminData = await admins.find({})

    if (!checkAdminData || (checkAdminData && checkAdminData.length <= 0)) {
        const hashedPassword = bcrypt.hashSync('@Prabu123', 10);

        const insertAdminData = await admins.create({

            firstName: "Prabu",
            lastName: "D",
            role: 'admin',
            email: "prabuadmin@yopmail.com",
            password: hashedPassword,
            phone: '9042152223',
            code: '+91',
            userName: "admin"

        })

    }

}
checkAdminDetails()

module.exports = admins 
