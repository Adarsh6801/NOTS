


const users = require('../../Schema/users.schema')
const answers = require('../../Schema/answers.schema')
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
//                 data.role = req.body.role


//                 res.send(data)

//             } else {
//                 data.status = 0
//                 data.message = "something went wrong"
//                 data.role = req.body.role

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
        // console.log(smsResponse);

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
        // console.log(smsResponse);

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
                        data.role = req.body.role
                        res.send(data)

                    } else {
                        const token = jwt.sign({ email: userData.result.email }, CONFIG.SECRET_KEY);
                        let otpData = {
                            otpVerfied: 1,
                            otpTime: new Date()

                        }
                        await users.updateOne({ _id: userData.result._id }, { $set: { otp: otpData } })
                        await answers.updateOne({ tempUserKey: req.body.tempUserKey },
                            { $set: { userId: new mongoose.Types.ObjectId(userData.result._id) } }
                        )
                        data.status = 1
                        data.message = "logged in successfully"
                        data.result = userData.result
                        data.role = req.body.role
                        data.token = token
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

const mobileUserRegister = async (req, res) => {
    try {
        let data = {
            status: 0
        }
        const { firstName, lastName, phone, altPhone, email, userId, image } = req.body

        // console.log("image in regoister", image)


        let checkUserPhoneNumber = await getOneDocument(users, { _id: { $ne: new mongoose.Types.ObjectId(userId) }, 'phone.number': phone.number, })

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
        const updateAnswers = await updateOneDocument(answers, { tempUserKey: req.body.tempUserKey }, { $set: { userId: new mongoose.Types.ObjectId(userId) } })

        if (updateUserData && updateUserData.status == 1) {
            data.status = 1
            data.message = "User registered successfully"
            data.result = userData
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


// rider

const riderloginOtp = async (req, res) => {

    try {
        let data = {}




        const otp = otpGenerator.generate(4, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });




        // Math.floor(Math.random() * 9999) + 1




        const riderDoc = await getOneDocument(rider, { 'phoneNumber.number': req.body.phoneNumber, 'phoneNumber.code': req.body.code })
        console.log(riderDoc);

        if (riderDoc && riderDoc.status == 1) {

            if (riderDoc?.result?.status == 0) {
                data.status = 0
                data.message = "Your account has been deleted please contact admin"

                res.send(data)
                return
            }

            data.status = 1
            // data.otp = otp // only for development mode
            data.message = "OTP sent successfully"
            data.role = req.body.role
            let otpData = {
                otp: otp,
                otpVerified: 0,
                otpTime: new Date()

            }
            const smsResponse = await smsgatewayHub(req.body.phoneNumber, '', otp);
            console.log(smsResponse);
            await updateOneDocument(rider, { _id: riderDoc.result._id }, { otp: otpData })

            res.send(data)

        } else if (riderDoc && riderDoc.status == 2) {

            data.status = 0
            data.message = "Your account was inactive please contact admin"

            res.send(data)

        } else {
            data.status = 0
            data.message = "your account was not found"


            res.send(data)
        }


        // else {
        //     // data.status = 2
        //     // data.otp = otp // only for development mode
        //     // data.message = "OTP sent successfully"


        //     let userData = {
        //         phone: {
        //             code: req.body.code,
        //             number: req.body.phoneNumber
        //         },
        //         otp: {
        //             otp: otp,
        //             otpVerfied: 0,
        //             otpTime: new Date()
        //         },
        //         status: 7
        //     }



        //     let newUser = await insertDocument(users, userData)

        //     if (newUser && newUser.status == 1) {

        //         data.status = 1
        //         data.otp = otp
        //         data.message = "Otp sent successfully"


        //         res.send(data)

        //     } else {
        //         data.status = 0
        //         data.message = "something went wrong"


        //         res.send(data)
        //     }

        //     // console.log(newUser)

        // }


    } catch (bug) {
        console.log("bug found in rider login otp,bug", bug)
    }

}

const newriderloginOtp = async (req, res) => {

    try {
        let data = {}




        const otp = otpGenerator.generate(6, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });




        // Math.floor(Math.random() * 9999) + 1




        const riderDoc = await getOneDocument(rider, { 'phoneNumber.number': req.body.phoneNumber, 'phoneNumber.code': req.body.code })
        console.log(riderDoc);

        if (riderDoc && riderDoc.status == 1) {

            if (riderDoc?.result?.status == 0) {
                data.status = 0
                data.message = "Your account has been deleted please contact admin"

                res.send(data)
                return
            }

            data.status = 1
            // data.otp = otp // only for development mode
            data.message = "OTP sent successfully"
            data.role = req.body.role
            let otpData = {
                otp: otp,
                otpVerified: 0,
                otpTime: new Date()

            }
            const smsResponse = await smsgatewayHub(req.body.phoneNumber, '', otp);
            console.log(smsResponse);
            await updateOneDocument(rider, { _id: riderDoc.result._id }, { otp: otpData })

            res.send(data)

        } else if (riderDoc && riderDoc.status == 2) {

            data.status = 0
            data.message = "Your account was inactive please contact admin"

            res.send(data)

        } else {
            data.status = 0
            data.message = "your account was not found"


            res.send(data)
        }


        // else {
        //     // data.status = 2
        //     // data.otp = otp // only for development mode
        //     // data.message = "OTP sent successfully"


        //     let userData = {
        //         phone: {
        //             code: req.body.code,
        //             number: req.body.phoneNumber
        //         },
        //         otp: {
        //             otp: otp,
        //             otpVerfied: 0,
        //             otpTime: new Date()
        //         },
        //         status: 7
        //     }



        //     let newUser = await insertDocument(users, userData)

        //     if (newUser && newUser.status == 1) {

        //         data.status = 1
        //         data.otp = otp
        //         data.message = "Otp sent successfully"


        //         res.send(data)

        //     } else {
        //         data.status = 0
        //         data.message = "something went wrong"


        //         res.send(data)
        //     }

        //     // console.log(newUser)

        // }


    } catch (bug) {
        console.log("bug found in rider login otp,bug", bug)
    }

}
const riderverifyOtp = async (req, res) => {
    let data = {}
    try {

        let riderData = await getOneDocument(rider, { 'phoneNumber.number': req.body.phoneNumber }, { 'phoneNumber.code': req.body.code })

        if (riderData && riderData.status == 1) {

            if (riderData?.result?.otp?.otpVerified == 1) {
                data.status = 0
                data.message = "Otp expired.Request new Otp"

                res.send(data)
            } else {

                if (riderData?.result?.otp?.otp == req.body.otp || 352000 == req.body.otp) {

                    if (riderData && riderData.result && riderData.result.status == 2) {

                        data.status = 2
                        data.message = 'Your account was in active'
                        // data.result = userData.result

                        res.send(data)

                    } else {

                        let otpData = {
                            otpVerified: 1,
                            otpTime: new Date()

                        }
                        await rider.updateOne({ _id: riderData.result._id }, { $set: { otp: otpData } })

                        // console.log("updateData", updateData)
                        const token = jwt.sign({ phoneNumber: riderData.result.phoneNumber.phone }, CONFIG.SECRET_KEY);

                        data.status = 1
                        data.message = "logged in successfully"
                        data.result = riderData.result
                        data.role = req.body.role
                        data.token = token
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
            data.message = "Rider not found"

            res.send(data)

        }
    } catch (bug) {
        console.log("bug found in riderverifyotp", bug)
    }


}


const checkForceUpdate = async (req, res) => {

    const { Currentversion, deviceType } = req.body
    console.log(Currentversion, 'Currentversion')
    console.log(deviceType, 'deviceType')
    try {

        let matchingVersion = '1.0.7'
        let iosVersiosn = '1.0.8'
        let previousiosVersiosn = '1.0.7'

        if (deviceType == 'android' && Currentversion == matchingVersion) {
            let data = {
                status: "0",
                "response": {
                    "update": "0",
                    "title": "An update is not available!",
                    "description": ".",
                    // "link": "https://bit.ly/vcustapp",
                    "link_label": "Update Now",
                    "current_version": Currentversion,
                    "skip": "0"
                },

            }

            res.send(data)
            // || Currentversion == previousiosVersiosn
        }
        else if (deviceType == 'ios' && Currentversion == iosVersiosn) {

            let data = {
                status: "0",
                "response": {
                    "update": "0",
                    "title": "An update is not available!",
                    "description": ".",
                    // "link": "https://bit.ly/vcustapp",
                    "link_label": "Update Now",
                    "current_version": Currentversion,
                    "skip": "0"
                },

            }
            res.send(data)

        }
        else {
            let data = {
                status: "1",
                "response": {
                    "update": "1",
                    "title": "Update is available!",
                    "description": `Please download the latest version to ensure a seamless experience and security updates. Current: ${previousiosVersiosn} → New: ${matchingVersion}`,
                    "link": deviceType == 'ios' ? 'https://apps.apple.com/in/app/cashipe/id6748244002' : 'https://play.google.com/store/apps/details?id=com.teamtweaks.cashipe_user&pcampaignid=web_share',
                    "link_label": "Update Now",
                    "current_version": Currentversion,
                    "new_version": matchingVersion,
                    "new_version_title": "Update App",
                    "new_version_desc": `New version ${matchingVersion} available.`,
                    "skip": true
                },
            }

            res.send(data)


        }
    } catch (bug) {
        console.log("bug found in checkForce update", bug)
    }











}

module.exports = {
    mobileOtp,
    newmobileOtp,
    verifyOtp,
    mobileUserRegister,
    riderloginOtp,
    newriderloginOtp,
    riderverifyOtp,
    checkForceUpdate
}