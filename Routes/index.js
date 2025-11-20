

const CONFIG = require('../Config/configServer.js')
// const { admins } = require('../Schema/administrator.schema.js')
const { check, body, validationResult, sanitizeBody } = require('express-validator');

module.exports = function (app, passport, io) {
    require('../Middleware/passport.js')(passport, io)

    const { adminLogin, newadminLogin, adminVerifyOtp, adminLogout } = require('../Controller/Authentication/adminAuthentication.js')
    const { mobileRegister } = require('../Controller/Authentication/mobileAuthentication.js')


    app.post('/admin', [check('phone').notEmpty().withMessage("Phone number should not be empty")
    ],
        (req, res, next) => {
            const errors = validationResult(req).array();
            if (errors && errors.length > 0) {
                return res.send({ status: false, message: errors[0].msg });
            }
            next();
        }, adminLogin
    );
    app.post('/v1/admin', [check('phone').notEmpty().withMessage("Phone number should not be empty")
    ],
        (req, res, next) => {
            const errors = validationResult(req).array();
            if (errors && errors.length > 0) {
                return res.send({ status: false, message: errors[0].msg });
            }
            next();
        }, newadminLogin
    );

    app.post('/admin/verify-otp', adminVerifyOtp)
    app.post('/admin/logout', adminLogout)


    // app.post('/mobileUserRegister', [check('username').notEmpty().withMessage("Username should not be empty"),
    // check('password').notEmpty().withMessage("Password should not be empty")
    // ],
    //     (req, res, next) => {
    //         const errors = validationResult(req).array();
    //         if (errors && errors.length > 0) {
    //             return res.send({ status: false, message: errors[0].msg });
    //         }
    //         next();
    //     }, function (req, res, next) {
    //         passport.authenticate('mobile-user-register', function (err, user, info) {
    //             if (err || !user) {
    //                 req.message = info
    //                 req.loginStatus = false

    //             } else {
    //                 req.data = user;

    //                 req.loginStatus = true
    //                 req.message = info
    //                 // res.send({ message: info, data: user });
    //                 next()
    //             }
    //         })(req, res, next)
    //     }, mobileRegister
    // );



}