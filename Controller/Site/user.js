const { default: mongoose } = require("mongoose");
const EventEmitter = require("events");

const eventEmitter = new EventEmitter();
const moment = require('moment')
const {
    getAggregation,
    Count,
    getOneDocument,
    updateOneDocument,
    insertDocument,
    getDocument,
    deleteDocument,
} = require("../../Model/dbQuery");
const brands = require("../../Schema/brands.schema");
const city = require("../../Schema/city.schema");
const gadgets = require("../../Schema/gadgets.schema");
const model = require("../../Schema/model.schema");
const users = require("../../Schema/users.schema");
const address = require("../../Schema/manageAdress.schema");
const questionCategory = require("../../Schema/questionCategory.schema");
const questions = require("../../Schema/questions.schema");
const cart = require("../../Schema/cart.schema");
const series = require("../../Schema/series.schema");
const variant = require("../../Schema/variant.schema");
const pincodes = require("../../Schema/pincode.schema");
const state = require("../../Schema/state.schema");
const district = require("../../Schema/district.schema");
const answers = require("../../Schema/answers.schema");
const rider = require("../../Schema/rider.schema");
const settings = require("../../Schema/settings.schema");
const orders = require("../../Schema/orders.schema");
const { pipeline } = require("stream");
const generateInvoice = require("../../helpers/invoice/createInvoice");
const { stat } = require("fs");










const editUser = async (req, res) => {
    let data = {};
    try {
        let userData = await getOneDocument(users, {
            _id: new mongoose.Types.ObjectId(req.body.userId),
        });

        if (userData && userData.status == 1) {
            data.status = 1;
            data.message = "user found successfully";
            data.result = userData.result;
            res.send(data);
        } else {
            data.status = 0;
            data.message = "user not found";
            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "user not found";
        res.send(data);
        console.log("bug found in edit user api", bug);
    }
};

const userUpdate = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    let phone = req.body.phone;
    let altPhone = req.body.altPhone;

    if (typeof phone === 'string') {
      phone = JSON.parse(phone);
    }

    if (altPhone && typeof altPhone === 'string') {
      try {
        altPhone = JSON.parse(altPhone);
      } catch (err) {
        altPhone = null; // If parsing fails, treat as null
      }
    }

    const {
      email,
      firstName,
      lastName,
      userId,
      pincode,
      pincodeId,
      stateId,
      state,
      pinCodeName,
    } = req.body;

    // Check for phone number duplicates
    const checkUserPhoneNumber = await getOneDocument(users, {
      _id: { $ne: new mongoose.Types.ObjectId(userId) },
      $or: [
        { "phone.number": phone.number },
        { "altPhone.altnumber": phone.number },
      ],
    });

    if (checkUserPhoneNumber && checkUserPhoneNumber.status === 1) {
      data.message = "Phone number already exists";
      return res.send(data);
    }

    // Check for altPhone only if it has a valid altnumber
    if (altPhone?.altnumber) {
      const checkUserAltphone = await getOneDocument(users, {
        _id: { $ne: new mongoose.Types.ObjectId(userId) },
        $or: [
          { "phone.number": altPhone.altnumber },
          { "altPhone.altnumber": altPhone.altnumber },
        ],
      });

      if (checkUserAltphone && checkUserAltphone.status === 1) {
        data.message = "Alternative phone number already exists";
        return res.send(data);
      }
    }

    // Check email
    const checkUserEmail = await getOneDocument(users, {
      _id: { $ne: new mongoose.Types.ObjectId(userId) },
      email,
    });

    if (checkUserEmail && checkUserEmail.status === 1) {
      data.message = "Email already exists";
      return res.send(data);
    }

    const updateData = {
      phone,
      altPhone: altPhone?.altnumber ? altPhone : {}, // Save only if exists
      email,
      firstName,
      lastName,
      pincode,
      pincodeId,
      stateId,
      state,
      pinCodeName,
    };

    if (req.imageUrls?.webp) {
      updateData.image = req.imageUrls.webp;
    }

    const updateUser = await updateOneDocument(
      users,
      { _id: new mongoose.Types.ObjectId(userId) },
      updateData
    );

    const userdata = await getOneDocument(users, {
      _id: new mongoose.Types.ObjectId(userId),
    });

    if (updateUser && updateUser.status === 1) {
      data.status = 1;
      data.message = "User profile updated successfully";
      data.userdata = userdata;
    } else {
      data.message = "Something went wrong";
    }

    res.send(data);
  } catch (bug) {
    console.log("bug found in userUpdate api", bug);
    data.message = "Something went wrong";
    data.error = bug;
    res.send(data);
  }
};


const updateUserLocation = async (req, res) => {
  let data = { status: 0 };

  try {
    const {
      userId,
      pincode,
      pincodeId,
      stateId,
      state,
      pinCodeName
    } = req.body;

    if (!userId || !pincode || !pincodeId || !stateId || !state || !pinCodeName) {
      data.message = "Missing required location fields";
      return res.send(data);
    }

    const updateData = {
      pincode,
      pincodeId,
      stateId,
      state,
      pinCodeName
    };

    const updated = await updateOneDocument(
      users,
      { _id: new mongoose.Types.ObjectId(userId) },
      updateData
    );

    const userdata = await getOneDocument(users, {
      _id: new mongoose.Types.ObjectId(userId),
    });

    if (updated && updated.status === 1) {
      data.status = 1;
      data.message = "Location updated successfully";
      data.userdata = userdata;
    } else {
      data.message = "Something went wrong while updating location";
    }

    res.send(data);
  } catch (err) {
    console.log("Error in updateUserLocation:", err);
    data.message = "Internal server error";
    data.error = err;
    res.send(data);
  }
};


const addUpdateAddress = async (req, res) => {
    let data = {
        status: 0,
    };
    const {
        userId,
        firstName,
        lastName,
        pincode,
        locality,
        addressArea,
        city,
        state,
        mobNumber,
    } = req.body;
    let addUpdateAddressData = {
        userId,
        firstName,
        lastName,
        pincode,
        locality,
        addressArea,
        city,
        state,
        mobNumber,
    };
    try {


       const checkValidPincode = await getOneDocument(pincodes, { code: pincode, status: 1 })

        if (checkValidPincode && checkValidPincode.status == 0) {

            data.message = "Service not available for " + pincode

            res.send(data)
            return
        }
        
        if (req.body.addressId) {
            let updateAdress = await updateOneDocument(
                address,
                { _id: new mongoose.Types.ObjectId(req.body.addressId) },
                addUpdateAddressData
            );

            if (updateAdress && updateAdress.status == 1) {
                data.status = 1;
                data.message = "Address updated successfully";

                res.send(data);
            } else {
                data.message = "something went wrong";

                res.send(data);
            }
        } else {
            let addAddress = await insertDocument(address, addUpdateAddressData);

            if (addAddress && addAddress.status == 1) {
                data.status = 1;
                data.message = "Address added successfully";
                data.result = addAddress.result;

                res.send(data);
            } else {
                data.message = "something went wrong";

                res.send(data);
            }
        }
    } catch (bug) {
        data.message = "something went wrong";

        res.send(data);
        console.log("bug found in add update address", bug);
    }
};

const addressList = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { userId } = req.body;

        let addressListPipeLine = [
            {
                $match: { userId: new mongoose.Types.ObjectId(userId) },
            },
            {
                $sort: { createdAt: -1 },
            },
        ];
        let addressList = await getAggregation(address, addressListPipeLine);

        if (addressList && addressList.status == 1) {
            data.status = 1;
            data.message = "Address retrived successfully";
            data.result = addressList.result;
            res.send(data);
        } else {
            data.message = "Address not found";
            data.result = [];
            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        res.send(data);
        console.log("bug found in address list", bug);
    }
};

const editAdress = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { addressId } = req.body;

        const findAddress = await getOneDocument(address, {
            _id: new mongoose.Types.ObjectId(addressId),
        });

        if (findAddress && findAddress.status == 1) {
            data.message = "address retrived successfully";
            data.result = findAddress.result;
            res.send(data);
        } else {
            data.message = "No address found";

            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";

        res.send(data);
        console.log("bug found in edit address api", bug);
    }
};

const deleteAdress = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { addressId } = req.body;

        let deleteAdress = await deleteDocument(address, {
            _id: new mongoose.Types.ObjectId(addressId),
        });

        if (deleteAdress && deleteAdress.status == 1) {
            data.status = 1;
            data.message = "Address deleted successfully";

            res.send(data);
        } else {
            data.status = 0;
            data.message = "Address not deleted";

            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "Something went wrong";
        data.error = bug;
        console.log(bug);

        res.send(data);
    }
};


module.exports = {
    deleteAdress,
    editAdress,
    addressList,
    addUpdateAddress,
    userUpdate,
    editUser,
    updateUserLocation

}