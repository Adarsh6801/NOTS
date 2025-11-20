

var LocalStrategy = require('passport-local').Strategy;
const jwt = require('jsonwebtoken');
const CONFIG = require('../Config/configServer')
const bcrypt = require('bcrypt')
const { getOneDocument, updateOneDocument } = require('../Model/dbQuery');
const admins = require('../Schema/administrator.schema');

function jwtSign(payload) {
    var token = jwt.sign(payload, CONFIG.SECRET_KEY);
    return token;
}
module.exports = async (passport) => {


    passport.use('adminLogin', new LocalStrategy(
        {
            usernameField: 'username',
            passwordField: 'password',
            passReqToCallback: true // allows us to pass back the entire request to the callback
        },


        // admin login updated
        async function (req, username, password, done) {
            try {

                var authHeader = jwtSign({ userName: username });
                var validPassword = async function (password, passwordb) {
                    let res = await bcrypt.compare(password, passwordb);
                    return res;
                };

                const user = await getOneDocument(admins, { userName: { $regex: new RegExp(`^${username}$`, 'i') }, role: { $in: ['admin', 'subadmin'] }, status: 1 })
                // console.log("user", user)

                if (user.status === 0) {
                    return done(null, false, { message: `You are not authorized to sign in.` });


                } else {
                    if (!await validPassword(req.body.password, user.result.password)) {
                        return done(null, false, { message: 'You are not authorized to sign in.' });
                    } else {
                        if (typeof req.session.passport == 'undefined') {
                            req.session.passport = {};
                        }
                        req.session.passport.header = authHeader;
                        var data = { activity: {} };
                        data.activity.last_login = Date();
                        const update = await updateOneDocument(admins, { _id: user.result._id }, data)
                        if (update.status === 0) {
                            return done(null, false, { message: err });
                        } else {
                            return done(null, user);
                        }
                    }
                }
            } catch (bug) {
                console.error("bug found in admin login", bug)
            }

        }));





    passport.use('site-user-register', new LocalStrategy({
        usernameField: 'email',
        passwordField: 'first_name',
        passReqToCallback: true // allows us to pass back the entire request to the callback
    },
        function (req, email, first_name, done, res) {
            process.nextTick(async function () {

                var data = {};
                data.status = '0';
                var message = '';
                var request = {};
                if (req.body.referral_code) {
                    data.referral_code = req.body.referral_code;
                }
                data.email = req.body.email;
                // data.password = req.body.password;
                data.username = req.body.username;
                data.first_name = req.body.first_name || "";
                data.last_name = req.body.last_name || "";
                data.country_code = req.body.phone.code || '';
                data.phone_number = req.body.phone.number || '';
                data.otp = req.body.otp || null;
                // data.gender = req.body.gender || '';
                data.role = 'user';
                data.status = '1';
                var authHeader = jwtSign({ email: req.body.email });
                if (req.body.username) {
                    let data = await db.GetOneDocument('users', { 'username': req.body.username }, {}, {})
                    console.log(data)
                    if (data.status) {
                        return done(null, false, { message: 'Firstname or Lastname are already exists!' });
                    }

                }
                if (req.body.social_id) {
                    const settings = await db.GetOneDocument('settings', { 'alias': 'general' }, {}, {})
                    if (!settings.status) {
                        return done(null, false, 'Configure your website settings');
                    } else {
                        const user = await db.GetOneDocument('users', { $or: [{ 'social_login.google_id': req.body.social_id }, { 'email': req.body.email }] }, {}, {})
                        if (!user) {
                            return done("");
                        } else {
                            if (user.status) {
                                if (user.status == 0) {
                                    return done(null, false, { message: 'Your account is currently unavailable' });
                                } else if (user.doc.status == 2) {
                                    return done(null, false, { message: 'Your account is inactive...Please contact administrator for further details' });
                                } else {
                                    return done(null, {
                                        "user_image": settings.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
                                        "user_id": user.doc._id,
                                        "user_name": user.doc.username,
                                        "status": user.doc.status,
                                        "role": user.doc.role,
                                        "email": user.doc.email,
                                        // "country_code": user.doc.phone.code,
                                        // "phone_number": user.doc.phone.number,
                                        "unique_code": user.doc.unique_code,
                                        "refered_code": '',
                                        "message": "You are Logged In successfully",
                                        "currency_code": settings.settings.currency_code,
                                        "currency_symbol": settings.settings.currency_symbol,
                                        token: authHeader,
                                    }, { message: "You are Logged In successfully" });
                                }
                            } else {
                                console.log("token:authHeader,", authHeader)
                                var newdata = { phone: {} };
                                newdata.username = data.username;
                                newdata.last_name = data.last_name;
                                newdata.first_name = data.first_name;
                                newdata.unique_code = library.randomString(8, '#A');
                                newdata.role = 'user';
                                newdata.user_type = req.body.social_login;
                                newdata.email = data.email;
                                newdata.refer_activity = [];
                                if (req.body.social_login == 'facebook' && typeof req.body.social_id != 'undefined') {
                                    newdata.social_login = {}
                                    newdata.social_login.facebook_id = req.body.social_id;
                                }
                                if (req.body.social_login == 'google' && typeof req.body.social_id != 'undefined') {
                                    newdata.social_login = {}
                                    newdata.social_login.google_id = req.body.social_id;
                                }
                                newdata.status = 1;

                                newdata.verification = {};
                                var authHeader = jwtSign({ email: data.email });
                                const newUser = await db.InsertDocument('users', newdata)
                                if (!newUser) {
                                    return done(null, false, 'email-ID / Phone number already exists');
                                } else {
                                    if (typeof req.session.passport == 'undefined') {
                                        req.session.passport = {};
                                    }
                                    const admin = await db.GetOneDocument('admins', { 'role': { $in: ['admin'] }, 'status': 1 }, {}, {})
                                    mailData = {};
                                    mailData.template = 'user_signupto_user';
                                    mailData.to = newdata.email;
                                    mailData.html = [];
                                    mailData.html.push({ name: 'name', value: newdata.first_name + ' ' + newdata.last_name || "" });
                                    mailcontent.sendmail(mailData, function (err, response) {
                                    });


                                    req.session.passport.header = authHeader;
                                    return done(null, {
                                        "user_image": settings.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
                                        "user_id": response._id,
                                        "user_name": response.username,
                                        "status": response.status,
                                        "role": response.role,
                                        "email": response.email,
                                        // "country_code": response.phone.code,
                                        // "phone_number": response.phone.number,
                                        "unique_code": response.unique_code,
                                        "refered_code": '',
                                        "message": "Registered Successfully",
                                        "currency_code": settings.settings.currency_code,
                                        "currency_symbol": settings.settings.currency_symbol,
                                        "token": authHeader,
                                    }, { message: "Registered Successfully" });
                                }

                            }
                        }

                    }

                } else {
                    let condition = {};
                    if (req.body.email || (req.body.phone && req.body.phone.number && req.body.phone.code)) {
                        condition["$or"] = [];

                        if (req.body.email) {
                            condition["$or"].push({ email: req.body.email });
                        }

                        if (req.body.phone && req.body.phone.number && req.body.phone.code) {
                            condition["$or"].push({
                                $and: [
                                    { "phone.code": req.body.phone.code },
                                    { "phone.number": req.body.phone.number }
                                ]
                            });
                        }
                    }

                    let result = await db.GetOneDocument('users', condition, {}, {});
                    if (result.status) {
                        if (req.body.email === result.doc.email) {
                            return done(null, false, 'Email already exists');
                        }
                        if (result.doc.phone.number) {
                            if (req.body.phone.number === result.doc.phone.number) {
                                return done(null, false, 'Phone Number already exists');
                            }
                        }
                    }
                    let setting
                    await db.GetOneDocument('settings', { 'alias': 'general' }, {}, {}).then((res) => {
                        setting = res;
                    }).catch((err) => {
                        return done(null, false, err);
                    })
                    if (!setting) {
                        return done(null, false, 'Configure your website settings');
                    } else {
                        const settings = db.GetOneDocument('settings', { 'alias': 'sms' }, {}, {})
                        if (!settings) {
                            return done(null, false, 'Something Went Wrong..!',);
                        }
                        const subscribeData = await db.InsertDocument('subscribe', { email: data.email })
                        var newdata = { phone: {} };
                        console.log("+++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
                        console.log(data.first_name, data.last_name)
                        newdata.username = data.first_name.toLowerCase() + data.last_name.toLowerCase();
                        console.log(newdata.username)
                        newdata.last_name = data.last_name;
                        newdata.first_name = data.first_name;
                        newdata.unique_code = library.randomString(8, '#A');
                        newdata.role = 'user';
                        newdata.user_type = 'normal';
                        newdata.email = data.email;
                        newdata.gender = data.gender;
                        newdata.refer_activity = [];
                        if (typeof req.body.social_login == 'undefined') {
                            // newdata.password = bcrypt.hashSync(req.body.password, bcrypt.genSaltSync(8), null);
                        } else {
                            if (req.body.social_login == 'facebook' && typeof req.body.social_id != 'undefined') {
                                newdata.social_login = {}
                                newdata.social_login.facebook_id = req.body.social_id;
                            }
                            if (req.body.social_login == 'google' && typeof req.body.social_id != 'undefined') {
                                newdata.social_login = {}
                                newdata.social_login.google_id = req.body.social_id;
                            }
                        }
                        if (data.referral_code) {
                            newdata.referral_code = data.referral_code;
                            if (coupon && coupon != null && coupon != undefined && coupon.status && coupon.status == 1 && coupon.expires > new Date()) {
                                var initoffer = {};
                                initoffer.discount_amount = coupon.discount_amount;
                                initoffer.cart_amount = coupon.cart_amount;
                                initoffer.expire_date = Date.now() + (setting.settings.rov_period * 24 * 60 * 60 * 1000);
                                if (setting.settings.coupon_process == "onorder") {
                                    newdata.initprocess = setting.settings.coupon_process;
                                }
                                newdata.refer_activity.push(initoffer);
                                newdata.initoffer = {};
                                newdata.initoffer.discount_amount = coupon.discount_amount;
                                newdata.initoffer.cart_amount = coupon.cart_amount;
                            }
                        }
                        newdata.status = 1;
                        newdata.phone.code = data.country_code;
                        newdata.phone.number = data.phone_number;
                        newdata.verification = {};
                        console.log(newdata, 'newdatanewdata');

                        let new_User
                        var authHeader = jwtSign({ email: data.email });

                        try {
                            const newUser = await db.InsertDocument('users', newdata);
                            const admin = await db.GetOneDocument('admins', { 'role': { $in: ['admin'] }, 'status': 1 }, {}, {});

                            const mailData = {
                                template: 'user_signupto_user',
                                to: newdata.email,
                                html: []
                            };
                            mailData.html.push({ name: 'name', value: (newdata.first_name || "") + ' ' + (newdata.last_name || "") });


                            mailcontent.sendmail(mailData, function (err, response) {
                                if (err) {
                                    console.error("Error sending email:", err);
                                } else {
                                    console.log("Email sent successfully:", response);
                                }
                            });
                            if (typeof req.session.passport == 'undefined') {
                                req.session.passport = {};
                            }
                            req.session.passport.header = authHeader;
                            if (setting.doc.settings.coupon_process == 'instant' && coupon && coupon != null && coupon != undefined && coupon.expires > new Date() && req.body.referral_code) {
                                var coupondata = {};
                                coupondata.discount_amount = coupon.discount_amount;
                                coupondata.cart_amount = coupon.cart_amount;
                                coupondata.expire_date = Date.now() + (setting.doc.settings.rov_period * 24 * 60 * 60 * 1000);
                                db.UpdateDocument('users', { 'unique_code': req.body.referral_code }, { $push: { refer_activity: coupondata } }, {}, function (err, referrer) { });
                            }
                            if (req.body.referral_code && coupon && coupon != null) {
                                db.UpdateDocument('refer_coupon', { '_id': coupon._id }, { $inc: { refer_count: 1 } }, {}, function (err, referrer) { });
                            }
                            return done(null, {
                                "user_image": setting.doc.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
                                "user_id": newUser._id,
                                "user_name": newUser.username,
                                "status": newUser.status,
                                "role": newUser.role,
                                "email": newUser.email,
                                "country_code": newUser.phone.code,
                                "phone_number": newUser.phone.number,
                                "unique_code": newUser.unique_code,
                                "refered_code": '',
                                "message": "Registered Successfully",
                                "currency_code": setting.doc.settings.currency_code,
                                "currency_symbol": setting.doc.settings.currency_symbol,
                                "token": authHeader,
                            }, { message: "Registered Successfully" });
                        } catch (err) {
                            return done(null, false, err);
                        }


                    }
                }
            });
        }));
    // passport.use('mobile-user-register', new LocalStrategy({
    //     usernameField: 'phoneNumber',
    //     passwordField: '',
    //     passReqToCallback: true // allows us to pass back the entire request to the callback
    // },
    //     function (req, email, first_name, done, res) {
    //         process.nextTick(async function () {

    //             var data = {};
    //             data.status = '0';
    //             var message = '';
    //             var request = {};
    //             if (req.body.referral_code) {
    //                 data.referral_code = req.body.referral_code;
    //             }
    //             data.email = req.body.email;
    //             // data.password = req.body.password;
    //             data.username = req.body.username;
    //             data.first_name = req.body.first_name || "";
    //             data.last_name = req.body.last_name || "";
    //             data.country_code = req.body.phone.code || '';
    //             data.phone_number = req.body.phone.number || '';
    //             data.otp = req.body.otp || null;
    //             // data.gender = req.body.gender || '';
    //             data.role = 'user';
    //             data.status = '1';
    //             var authHeader = jwtSign({ email: req.body.email });
    //             if (req.body.username) {
    //                 let data = await db.GetOneDocument('users', { 'username': req.body.username }, {}, {})
    //                 console.log(data)
    //                 if (data.status) {
    //                     return done(null, false, { message: 'Firstname or Lastname are already exists!' });
    //                 }

    //             }
    //             if (req.body.social_id) {
    //                 const settings = await db.GetOneDocument('settings', { 'alias': 'general' }, {}, {})
    //                 if (!settings.status) {
    //                     return done(null, false, 'Configure your website settings');
    //                 } else {
    //                     const user = await db.GetOneDocument('users', { $or: [{ 'social_login.google_id': req.body.social_id }, { 'email': req.body.email }] }, {}, {})
    //                     if (!user) {
    //                         return done("");
    //                     } else {
    //                         if (user.status) {
    //                             if (user.status == 0) {
    //                                 return done(null, false, { message: 'Your account is currently unavailable' });
    //                             } else if (user.doc.status == 2) {
    //                                 return done(null, false, { message: 'Your account is inactive...Please contact administrator for further details' });
    //                             } else {
    //                                 return done(null, {
    //                                     "user_image": settings.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
    //                                     "user_id": user.doc._id,
    //                                     "user_name": user.doc.username,
    //                                     "status": user.doc.status,
    //                                     "role": user.doc.role,
    //                                     "email": user.doc.email,
    //                                     // "country_code": user.doc.phone.code,
    //                                     // "phone_number": user.doc.phone.number,
    //                                     "unique_code": user.doc.unique_code,
    //                                     "refered_code": '',
    //                                     "message": "You are Logged In successfully",
    //                                     "currency_code": settings.settings.currency_code,
    //                                     "currency_symbol": settings.settings.currency_symbol,
    //                                     token: authHeader,
    //                                 }, { message: "You are Logged In successfully" });
    //                             }
    //                         } else {
    //                             console.log("token:authHeader,", authHeader)
    //                             var newdata = { phone: {} };
    //                             newdata.username = data.username;
    //                             newdata.last_name = data.last_name;
    //                             newdata.first_name = data.first_name;
    //                             newdata.unique_code = library.randomString(8, '#A');
    //                             newdata.role = 'user';
    //                             newdata.user_type = req.body.social_login;
    //                             newdata.email = data.email;
    //                             newdata.refer_activity = [];
    //                             if (req.body.social_login == 'facebook' && typeof req.body.social_id != 'undefined') {
    //                                 newdata.social_login = {}
    //                                 newdata.social_login.facebook_id = req.body.social_id;
    //                             }
    //                             if (req.body.social_login == 'google' && typeof req.body.social_id != 'undefined') {
    //                                 newdata.social_login = {}
    //                                 newdata.social_login.google_id = req.body.social_id;
    //                             }
    //                             newdata.status = 1;

    //                             newdata.verification = {};
    //                             var authHeader = jwtSign({ email: data.email });
    //                             const newUser = await db.InsertDocument('users', newdata)
    //                             if (!newUser) {
    //                                 return done(null, false, 'email-ID / Phone number already exists');
    //                             } else {
    //                                 if (typeof req.session.passport == 'undefined') {
    //                                     req.session.passport = {};
    //                                 }
    //                                 const admin = await db.GetOneDocument('admins', { 'role': { $in: ['admin'] }, 'status': 1 }, {}, {})
    //                                 mailData = {};
    //                                 mailData.template = 'user_signupto_user';
    //                                 mailData.to = newdata.email;
    //                                 mailData.html = [];
    //                                 mailData.html.push({ name: 'name', value: newdata.first_name + ' ' + newdata.last_name || "" });
    //                                 mailcontent.sendmail(mailData, function (err, response) {
    //                                 });


    //                                 req.session.passport.header = authHeader;
    //                                 return done(null, {
    //                                     "user_image": settings.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
    //                                     "user_id": response._id,
    //                                     "user_name": response.username,
    //                                     "status": response.status,
    //                                     "role": response.role,
    //                                     "email": response.email,
    //                                     // "country_code": response.phone.code,
    //                                     // "phone_number": response.phone.number,
    //                                     "unique_code": response.unique_code,
    //                                     "refered_code": '',
    //                                     "message": "Registered Successfully",
    //                                     "currency_code": settings.settings.currency_code,
    //                                     "currency_symbol": settings.settings.currency_symbol,
    //                                     "token": authHeader,
    //                                 }, { message: "Registered Successfully" });
    //                             }

    //                         }
    //                     }

    //                 }

    //             } else {
    //                 let condition = {};
    //                 if (req.body.email || (req.body.phone && req.body.phone.number && req.body.phone.code)) {
    //                     condition["$or"] = [];

    //                     if (req.body.email) {
    //                         condition["$or"].push({ email: req.body.email });
    //                     }

    //                     if (req.body.phone && req.body.phone.number && req.body.phone.code) {
    //                         condition["$or"].push({
    //                             $and: [
    //                                 { "phone.code": req.body.phone.code },
    //                                 { "phone.number": req.body.phone.number }
    //                             ]
    //                         });
    //                     }
    //                 }

    //                 let result = await db.GetOneDocument('users', condition, {}, {});
    //                 if (result.status) {
    //                     if (req.body.email === result.doc.email) {
    //                         return done(null, false, 'Email already exists');
    //                     }
    //                     if (result.doc.phone.number) {
    //                         if (req.body.phone.number === result.doc.phone.number) {
    //                             return done(null, false, 'Phone Number already exists');
    //                         }
    //                     }
    //                 }
    //                 let setting
    //                 await db.GetOneDocument('settings', { 'alias': 'general' }, {}, {}).then((res) => {
    //                     setting = res;
    //                 }).catch((err) => {
    //                     return done(null, false, err);
    //                 })
    //                 if (!setting) {
    //                     return done(null, false, 'Configure your website settings');
    //                 } else {
    //                     const settings = db.GetOneDocument('settings', { 'alias': 'sms' }, {}, {})
    //                     if (!settings) {
    //                         return done(null, false, 'Something Went Wrong..!',);
    //                     }
    //                     const subscribeData = await db.InsertDocument('subscribe', { email: data.email })
    //                     var newdata = { phone: {} };
    //                     console.log("+++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
    //                     console.log(data.first_name, data.last_name)
    //                     newdata.username = data.first_name.toLowerCase() + data.last_name.toLowerCase();
    //                     console.log(newdata.username)
    //                     newdata.last_name = data.last_name;
    //                     newdata.first_name = data.first_name;
    //                     newdata.unique_code = library.randomString(8, '#A');
    //                     newdata.role = 'user';
    //                     newdata.user_type = 'normal';
    //                     newdata.email = data.email;
    //                     newdata.gender = data.gender;
    //                     newdata.refer_activity = [];
    //                     if (typeof req.body.social_login == 'undefined') {
    //                         // newdata.password = bcrypt.hashSync(req.body.password, bcrypt.genSaltSync(8), null);
    //                     } else {
    //                         if (req.body.social_login == 'facebook' && typeof req.body.social_id != 'undefined') {
    //                             newdata.social_login = {}
    //                             newdata.social_login.facebook_id = req.body.social_id;
    //                         }
    //                         if (req.body.social_login == 'google' && typeof req.body.social_id != 'undefined') {
    //                             newdata.social_login = {}
    //                             newdata.social_login.google_id = req.body.social_id;
    //                         }
    //                     }
    //                     if (data.referral_code) {
    //                         newdata.referral_code = data.referral_code;
    //                         if (coupon && coupon != null && coupon != undefined && coupon.status && coupon.status == 1 && coupon.expires > new Date()) {
    //                             var initoffer = {};
    //                             initoffer.discount_amount = coupon.discount_amount;
    //                             initoffer.cart_amount = coupon.cart_amount;
    //                             initoffer.expire_date = Date.now() + (setting.settings.rov_period * 24 * 60 * 60 * 1000);
    //                             if (setting.settings.coupon_process == "onorder") {
    //                                 newdata.initprocess = setting.settings.coupon_process;
    //                             }
    //                             newdata.refer_activity.push(initoffer);
    //                             newdata.initoffer = {};
    //                             newdata.initoffer.discount_amount = coupon.discount_amount;
    //                             newdata.initoffer.cart_amount = coupon.cart_amount;
    //                         }
    //                     }
    //                     newdata.status = 1;
    //                     newdata.phone.code = data.country_code;
    //                     newdata.phone.number = data.phone_number;
    //                     newdata.verification = {};
    //                     console.log(newdata, 'newdatanewdata');

    //                     let new_User
    //                     var authHeader = jwtSign({ email: data.email });

    //                     try {
    //                         const newUser = await db.InsertDocument('users', newdata);
    //                         const admin = await db.GetOneDocument('admins', { 'role': { $in: ['admin'] }, 'status': 1 }, {}, {});

    //                         const mailData = {
    //                             template: 'user_signupto_user',
    //                             to: newdata.email,
    //                             html: []
    //                         };
    //                         mailData.html.push({ name: 'name', value: (newdata.first_name || "") + ' ' + (newdata.last_name || "") });


    //                         mailcontent.sendmail(mailData, function (err, response) {
    //                             if (err) {
    //                                 console.error("Error sending email:", err);
    //                             } else {
    //                                 console.log("Email sent successfully:", response);
    //                             }
    //                         });
    //                         if (typeof req.session.passport == 'undefined') {
    //                             req.session.passport = {};
    //                         }
    //                         req.session.passport.header = authHeader;
    //                         if (setting.doc.settings.coupon_process == 'instant' && coupon && coupon != null && coupon != undefined && coupon.expires > new Date() && req.body.referral_code) {
    //                             var coupondata = {};
    //                             coupondata.discount_amount = coupon.discount_amount;
    //                             coupondata.cart_amount = coupon.cart_amount;
    //                             coupondata.expire_date = Date.now() + (setting.doc.settings.rov_period * 24 * 60 * 60 * 1000);
    //                             db.UpdateDocument('users', { 'unique_code': req.body.referral_code }, { $push: { refer_activity: coupondata } }, {}, function (err, referrer) { });
    //                         }
    //                         if (req.body.referral_code && coupon && coupon != null) {
    //                             db.UpdateDocument('refer_coupon', { '_id': coupon._id }, { $inc: { refer_count: 1 } }, {}, function (err, referrer) { });
    //                         }
    //                         return done(null, {
    //                             "user_image": setting.doc.settings.site_url + CONFIG.USER_PROFILE_IMAGE_DEFAULT,
    //                             "user_id": newUser._id,
    //                             "user_name": newUser.username,
    //                             "status": newUser.status,
    //                             "role": newUser.role,
    //                             "email": newUser.email,
    //                             "country_code": newUser.phone.code,
    //                             "phone_number": newUser.phone.number,
    //                             "unique_code": newUser.unique_code,
    //                             "refered_code": '',
    //                             "message": "Registered Successfully",
    //                             "currency_code": setting.doc.settings.currency_code,
    //                             "currency_symbol": setting.doc.settings.currency_symbol,
    //                             "token": authHeader,
    //                         }, { message: "Registered Successfully" });
    //                     } catch (err) {
    //                         return done(null, false, err);
    //                     }


    //                 }
    //             }
    //         });
    //     }));
}