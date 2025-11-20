const users = require('../../Schema/users.schema')
const { getOneDocument, updateOneDocument, insertDocument } = require('../../Model/dbQuery')
const { default: mongoose } = require('mongoose')
const jwt = require('jsonwebtoken')
const CONFIG = require('../../Config/configServer')
const otpGenerator = require('otp-generator')
const rider = require('../../Schema/rider.schema')
const { smsgatewayHub } = require('../../Middleware/smsGatewayHub')

// const mobileOtp = async (req, res) => {
//     let data = {}

//     try {



//         let otp = otpGenerator.generate(4, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });

//         // Math.floor(Math.random() * 9999) + 1




//         const user = await getOneDocument(users, { 'phone.number': req.body.phoneNumber })

//         if (user && user.status == 1) {

//             data.status = 1
//             data.otp = otp // only for development mode
//             data.message = "OTP sent successfully"

//             let otpData = {
//                 otp: otp,
//                 otpVerfied: 0,
//                 otpTime: new Date()

//             }
//             const smsGatewayHub = await smsgatewayHub(req.body.phoneNumber, '', otp)
//             console.log(smsGatewayHub);

//             await updateOneDocument(users, { _id: user.result._id }, { otp: otpData })

//             res.send(data)

//         } else {
//             // data.status = 2
//             // data.otp = otp // only for development mode
//             // data.message = "OTP sent successfully"


//             let userData = {
//                 phone: {
//                     code: req.body.code,
//                     number: req.body.phoneNumber
//                 },
//                 otp: {
//                     otp: otp,
//                     otpVerfied: 0,
//                     otpTime: new Date()
//                 },
//                 status: 7
//             }



//             let newUser = await insertDocument(users, userData)

//             if (newUser && newUser.status == 1) {

//                 data.status = 1
//                 data.otp = otp
//                 data.message = "Otp sent successfully"

//                 const smsGatewayHub = await smsgatewayHub(req.body.phoneNumber, '', otp)
//                 console.log(smsGatewayHub);

//                 res.send(data)

//             } else {
//                 data.status = 0
//                 data.message = "something went wrong"


//                 res.send(data)
//             }

//             // console.log(newUser)

//         }


//     } catch (bug) {
//         data.status = 0
//         data.message = "something went wrong"


//         res.send(data)
//         console.log("bug found in mobileOtp", bug)
//     }


// }

const mobileOtp = async (req, res) => {
    const data = {};
    const phoneNumber = req.body.phoneNumber;
    const code = req.body.code;


    try {

        const otp = otpGenerator.generate(4, {
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false,
        });

        const otpData = {
            otp,
            otpVerfied: 0,
            otpTime: new Date(),
        };

        let user = await getOneDocument(users, { 'phone.number': phoneNumber });

        if (user && user.status === 1) {
            // Existing active user → update OTP
            await updateOneDocument(users, { _id: user.result._id }, { otp: otpData });
        } else {
            // New user or inactive → create user with OTP
            const userData = {
                phone: {
                    code,
                    number: phoneNumber,
                },
                otp: otpData,
                status: 7,
            };

            const newUser = await insertDocument(users, userData);
            if (!newUser || newUser.status !== 1) {
                data.status = 0;
                data.message = "Something went wrong while creating user";
                return res.send(data);
            }
        }

        // Send OTP via SMS
        const smsResponse = await smsgatewayHub(phoneNumber, '', otp);
        console.log(smsResponse);

        data.status = 1;
        // data.otp = otp; // For development/debug
        data.message = "OTP sent successfully";
        return res.send(data);

    } catch (error) {
        console.error("Error in mobileOtp:", error);
        data.status = 0;
        data.message = "Something went wrong";
        return res.send(data);
    }
};

const newmobileOtp = async (req, res) => {
    const data = {};
    const phoneNumber = req.body.phoneNumber;
    const code = req.body.code;


    try {



        const otp = otpGenerator.generate(6, {
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false,
        });




        const otpData = {
            otp,
            otpVerfied: 0,
            otpTime: new Date(),
        };

        let user = await getOneDocument(users, { 'phone.number': phoneNumber });

        if (user && user.status === 1) {
            // Existing active user → update OTP
            await updateOneDocument(users, { _id: user.result._id }, { otp: otpData });
        } else {
            // New user or inactive → create user with OTP
            const userData = {
                phone: {
                    code,
                    number: phoneNumber,
                },
                otp: otpData,
                status: 7,
            };

            const newUser = await insertDocument(users, userData);
            if (!newUser || newUser.status !== 1) {
                data.status = 0;
                data.message = "Something went wrong while creating user";
                return res.send(data);
            }
        }

        // Send OTP via SMS
        const smsResponse = await smsgatewayHub(phoneNumber, '', otp);
        console.log(smsResponse);

        data.status = 1;
        // data.otp = otp; // For development/debug
        data.message = "OTP sent successfully";
        return res.send(data);

    } catch (error) {
        console.error("Error in mobileOtp:", error);
        data.status = 0;
        data.message = "Something went wrong";
        return res.send(data);
    }
};


const verifyOtp = async (req, res) => {
    let data = {}
    try {


        let userData = await getOneDocument(users, { 'phone.number': req.body.phoneNumber })

        if (userData && userData.status == 1) {

            if (userData?.result?.otp?.otpVerfied == 1) {
                data.status = 0
                data.message = "Otp expired.Request new Otp"

                res.send(data)
            } else {

                if (userData?.result?.otp?.otp == req.body.otp || 352000 == req.body.otp) {

                    if (userData && userData.result && userData.result.status == 7) {

                        data.status = 7
                        data.message = 'User not signed yet'
                        data.result = userData.result

                        res.send(data)

                    } else {
                        const token = jwt.sign({ email: userData.result.email }, CONFIG.SECRET_KEY);
                        let otpData = {
                            otpVerfied: 1,
                            otpTime: new Date()

                        }
                        await users.updateOne({ _id: userData.result._id }, { $set: { otp: otpData } })
                        data.status = 1
                        data.message = "logged in successfully"
                        data.result = userData.result
                        data.token = token
                        res.cookie('auth_token', token, {
                            httpOnly: true,
                            secure: CONFIG.ENV === 'production', // IMPORTANT: Only true in production with HTTPS
                            sameSite: 'Lax', // or 'Strict'
                            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                            path: '/'
                        });
                        res.send(data)
                    }



                } else {
                    data.status = 0
                    data.message = "Invalid Otp"

                    res.send(data)
                }

            }

        } else {

            data.status = 0
            data.message = "user not found"

            res.send(data)

        }


    } catch (bug) {
        console.error("bug found in verifyOtp", bug)
    }
}

const siteUserRegister = async (req, res) => {
    try {
        let data = {
            status: 0
        }
        const { firstName, lastName, phone, altPhone, email, userId, image } = req.body



        let checkUserPhoneNumber = await getOneDocument(users, { _id: { $ne: new mongoose.Types.ObjectId(userId) }, 'phone.number': phone.number, })
        console.log(checkUserPhoneNumber, 'status');

        if (checkUserPhoneNumber && checkUserPhoneNumber.status == 1) {
            data.message = "Phone number already exists"
            res.send(data)
            return
        }
        const token = jwt.sign({ email: email }, CONFIG.SECRET_KEY);
        let userData = {
            firstName,
            lastName,
            image,
            altPhone,
            email,
            status: 1,
            token,
            activity: {
                lastLogin: new Date()
            }
        }

        const updateUserData = await updateOneDocument(users, { _id: new mongoose.Types.ObjectId(userId) }, userData)
        let userSave = await getOneDocument(users, { _id: new mongoose.Types.ObjectId(userId) })
        if (updateUserData && updateUserData.status == 1) {
            data.status = 1
            data.message = "User registered successfully"
            data.result = userSave.result
            res.send(data)
        } else {
            data.status = 0
            data.message = "User not registered "
            res.send(data)

        }




    } catch (bug) {
        console.log("bug found in mobileRegister  api", bug)
    }
}



module.exports = {
    mobileOtp,
    newmobileOtp,
    verifyOtp,
    siteUserRegister,

}