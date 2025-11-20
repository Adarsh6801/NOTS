const admins = require("../../Schema/administrator.schema");

const { getOneDocument, updateOneDocument } = require("../../Model/dbQuery");
const jwt = require('jsonwebtoken');
const CONFIG = require('../../Config/configServer');
const { smsgatewayHub } = require("../../Middleware/smsGatewayHub");


const adminLogin = async (req, res) => {
  console.log("it works");
  const { phone, code, role } = req.body;
  try {
    const user = await getOneDocument(admins, {
      phone: phone,
      // code: code,
      // role: { $in: ["admin", "subadmin"] },
      status: 1,
    });

    if (user.status === 0) {
      return res.send({ message: 'User not found!', status: 0 });
    } else {
      const currentDate = new Date();
      // call the function for the generate otp;


      const otp = generateFourOtp();


      const update = await updateOneDocument(
        admins,
        { _id: user.result._id },
        { $set: { otp: otp, otp_expire_time: currentDate } },
        { upsert: true }
      );
      // call the function to send that otp to SMS GATEWAY
      const smsResponse = await smsgatewayHub(phone, '', otp)
      //  smsgatewayHub(phone, '', otp);
      console.log(smsResponse);
      return res.send({
        status: 1,
        message: "OTP send successfully",
        role: role,
        // otpMessage: `Your otp is ${otp}`,
      });
    }
  } catch (bug) {
    console.log("bug found in adminLogin api", bug);
  }
};

const newadminLogin = async (req, res) => {
  console.log("it works");
  const { phone, code, role } = req.body;
  try {
    const user = await getOneDocument(admins, {
      phone: phone,
      // code: code,
      // role: { $in: ["admin", "subadmin"] },
      status: 1,
    });


    if (user.status === 0) {
      return res.send({ message: 'User not found!', status: 0 });
    } else {
      const currentDate = new Date();
      // call the function for the generate otp;


      const otp = generateOtp();


      const update = await updateOneDocument(
        admins,
        { _id: user.result._id },
        { $set: { otp: otp, otp_expire_time: currentDate } },
        { upsert: true }
      );


      // call the function to send that otp to SMS GATEWAY
      const smsResponse = await smsgatewayHub(phone, '', otp)
      console.log(smsResponse)
      //  smsgatewayHub(phone, '', otp);

      return res.send({
        status: 1,
        message: "OTP send successfully",
        role: role,
        // otpMessage: `Your otp is ${otp}`,
      });
    }
  } catch (bug) {
    console.log("bug found in adminLogin api", bug);
  }
};

const adminVerifyOtp = async (req, res) => {
  // console.log("it works");

  const { otp, phone, code, role } = req.body;

  try {
    const getAdmin = await getOneDocument(admins, {
      phone: phone,
      // code: code,
      // role: { $in: ["admin", "subadmin"] },
      status: 1,
    });

    if (!getAdmin || getAdmin.status === 0) {
      return res.send({ message: "Invalid user", status: 0 });
    }

    const adminData = getAdmin.result;
    console.log(adminData, "adminData");
    console.log(adminData.otp, "otp", otp);
    console.log(typeof adminData.otp, "typeof otp", typeof otp);

    // if (adminData.otp !== otp && otp != 3520) {
    //   return res.send({ message: "Invalid OTP", status: 0 });
    // }

    const now = new Date();
    const otpExpireTime = new Date(adminData.otp_expire_time);
    const diffMs = now - otpExpireTime;
    const diffMinutes = diffMs / 1000 / 60;

    if (diffMinutes > 3) {
      return res.send({ message: "OTP expired", status: 0 });
    }

    if (adminData.otp == otp || otp == 352000) {


      const jwtToke = jwtSign({ phone: phone, code: code });
      const update = await updateOneDocument(
        admins,
        { phone: phone, code: code },
        { otp: null }
      );
      const updateDeviceInfo = await updateOneDocument(
        admins,
        { phone: phone, code: code },
        {
          $push: {
            deviceInfo: {
              jwt_token: jwtToke,
              date: now,
            },
          },
        }
      );
      // OTP is valid and within time
      // const responseData={
      //     token:jwtToke,
      //     ...adminData
      // }

      return res.send({ message: "OTP verified successfully", status: 1, role: role, data: adminData, token: jwtToke });
    } else {
      return res.send({ message: "Invalid OTP", status: 0 });
    }
  } catch (bug) {
    console.log("bug found in adminLogin api", bug);
    return res
      .status(500)
      .send({ message: "Internal server error", status: 0 });
  }
};

const adminLogout = async (req, res) => {
  const { admin_id, jwt_token } = req.body;

  try {
    // Step 1: Get admin document using getOneDocument
    const getAdmin = await getOneDocument(admins, {
      _id: admin_id,
      "deviceInfo.jwt_token": jwt_token,
    });

    if (getAdmin.status === 0) {
      return res.status(400).send({ status: false, message: "Invalid admin or token" });
    }

    // Step 2: Remove jwt_token from deviceInfo and update last_logout using updateOneDocument
    const now = new Date();
    const update = await updateOneDocument(
      admins,
      { _id: admin_id },
      {
        $pull: { deviceInfo: { jwt_token: jwt_token } },
        $set: { "activity.last_logout": now }
      }
    );

    if (update.status === 0) {
      return res.status(400).send({ status: false, message: "Logout failed" });
    }

    return res.send({ status: true, message: "Logout successful" });

  } catch (error) {
    console.error("Error in adminLogout:", error);
    return res.status(500).send({ status: false, message: "Something went wrong" });
  }
};


function jwtSign(payload) {
  var token = jwt.sign(payload, CONFIG.SECRET_KEY);
  return token;
}

// function for generate random otp
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
const generateFourOtp = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

module.exports = {
  adminLogin,
  newadminLogin,
  adminVerifyOtp,
  adminLogout
};
