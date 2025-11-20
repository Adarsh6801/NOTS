
const mongoose = require('mongoose')


const settingsSchema = new mongoose.Schema({

    alias: { type: String, unique: true },
    settings: {}


}, { timestamps: true, versionKey: false })


const settings = mongoose.model('settings', settingsSchema, 'settings')


async function generalSettings() {


    const findSettings = await settings.findOne({ 'alias': 'general' })

    if (!findSettings || !findSettings._id) {


        const insertGeneralFindSettings = await settings.create({



            alias: 'general',
            settings: {
                siteTitle: "change your site title name here",
                siteAddress: "change your site address here",
                siteUrl: "change your site url or domain here",
                editorApiKey: "change your editor api here",
                phone: "change your phone number here",
                adminCommission: "change your admin commission here",
                orderIdPrefix: "change your orderIdPrefix here",
                appUrl: "change your aap Url here",
                playStoreUrl: "change your playStore Url here",
                logo: "change your logo here",
                footerLogo: "change your footer logo here",
                favicon: "change your favicon here",
                footerIcon: "change your footer Icon here",
                siteLogo: "change your site Logo here",
                meta: {
                    meta_title: 'change your meta title here',
                    meta_keyword: ['enter', 'your', 'meta', 'words', 'here'],

                },
                // smsConfig: "1",
                // 2- development
                // 1- live
                metaDescription: "change your meta description here",
                orderNumber: 0


            }
        })
    }

}
generalSettings()
// var settings_schema = {};
// settings_schema.settings = {
//     alias: { type: String, unique: true },
//     settings: {}
// };

// settings_schema.languages = {
//     name: String,
//     code: { type: String, unique: true },
//     translation: Object,
//     default: Number,
//     status: Number
// };

// settings_schema.currency = {
//     name: String,
//     code: { type: String, unique: true },
//     symbol: String,
//     value: String,
//     featured: String,
//     default: Number,
//     status: Number
// };
// settings_schema.billing_cycle = {
//     alias: { type: String, unique: true },
//     settings: {}

// }

// settings_schema.shipping = {
//     alias: { type: String, unique: true },
//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now },
//     settings: {
//         address: {
//             line1: { type: String, },
//             street: { type: String },
//             country: { type: String, },
//             city: { type: String, },
//             zipcode: { type: String },
//             state: { type: String },

//             phone: {
//                 code: { type: String, },
//                 number: { type: String, }
//             }
//         },
//         email: { type: String },
//         password: { type: String }
//     }
// }


// module.exports = settings_schema;
module.exports = settings