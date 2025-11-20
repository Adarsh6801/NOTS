const jwt = require('jsonwebtoken');
const admins = require('../../Schema/administrator.schema');
const { getOneDocument, updateOneDocument } = require("../../Model/dbQuery");

const isTokenExpired = (tokenDate) => {
  const now = new Date();
  const diffInMs = now - tokenDate;
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
  return diffInDays > 3;
};

const authMiddleware = async (req, res, next) => {
  const token = req.headers['authorization']?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Token missing' });
  console.log(token, 'token..........');
  const CONFIG = require('../../Config/configServer')


  try {
    const decoded = jwt.verify(token, CONFIG.SECRET_KEY);
    const { phone, code } = decoded; // Make sure your JWT includes these!

    const getAdmin = await getOneDocument(admins, {
      phone: phone,
      code: code,
      role: { $in: ["admin", "subadmin"] },
      status: 1,
    });

    if (!getAdmin || getAdmin.status === 0) {
      return res.send({ message: "Invalid user", status: 0 });
    }


    const adminData = getAdmin.result;
    const device = adminData.deviceInfo.find(d => d.jwt_token === token);
    if (!device) return res.status(401).json({ message: 'Session not found' });

    if (isTokenExpired(device.date)) {
      return res.status(401).json({ message: 'Session expired' });
    }

    // ✅ Update date for the matching token
    const updateResult = await updateOneDocument(
      admins,
      {
        _id: adminData._id,
        "deviceInfo.jwt_token": token
      },
      {
        $set: { "deviceInfo.$.date": new Date() }
      }
    );

    if (updateResult.status === 0) {
      console.log("Failed to update deviceInfo timestamp");
    }

    req.user = adminData;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized', error: err.message });
  }
};


module.exports = {
  authMiddleware
}