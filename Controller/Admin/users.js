const {
  getOneDocument,
  insertDocument,
  updateOneDocument,
  deleteDocument,
  getDocument,
  getCount,
  getAggregation,
} = require("../../Model/dbQuery");
const bcrypt = require("bcryptjs");
const { ObjectId } = require("mongodb");
const admin = require("../../Schema/administrator.schema");
const user = require("../../Schema/users.schema");
const address = require("../../Schema/manageAdress.schema");

const sanitizePhoneNumber = (number) =>
  Number(number?.replace(/\D/g, "")).toString() || "";

const orders = require("../../Schema/orders.schema");

const addUser = async (req, res) => {
  let data = {};
  try {
    const {
      _id,
      firstName,
      lastName,
      phoneNumber,
      phoneNumberCode,
      altPhoneNumber,
      altPhoneNumberCode,
      email,
      status,
    } = req.body;

    // const parsedPhone = typeof phoneNumber == 'string' ? JSON.parse(phoneNumber) : phoneNumber;
    console.log("req.files", req.processedImages);

    const userProfileImg = req.files ? req.files.filename : null;

    const phone_Number = {
      code: phoneNumberCode,
      number: sanitizePhoneNumber(phoneNumber),
    };

    const altPhone = {
      altcode: altPhoneNumberCode,
      altnumber: sanitizePhoneNumber(altPhoneNumber),
    };
    const cleanedPhoneNumber = sanitizePhoneNumber(phoneNumber);
    const cleanedAltPhoneNumber = sanitizePhoneNumber(altPhoneNumber);
    const phoneCheckQuery = {

      "phone.number": cleanedPhoneNumber,
    };

    console.log(phoneCheckQuery)
    // "phoneNumber.code": phoneNumberCode,
    const emailCheckQuery = {
      email: email,
    };

    if (_id) {
      phoneCheckQuery._id = { $ne: new ObjectId(_id) };
      emailCheckQuery._id = { $ne: new ObjectId(_id) };
    }

    // console.log(phoneCheckQuery, "phoneCheckQuery");

    const existingPhone = await getOneDocument(user, phoneCheckQuery);
    console.log(existingPhone, "eeeee");

    console.log(existingPhone, "exiiss");

    if (existingPhone.status == 1 && existingPhone.result) {
      data.message = "Phone number already exists";
      data.status = 0;
      return res.status(200).send(data);
    }

    const existingEmail = await getOneDocument(user, emailCheckQuery);
    console.log(existingEmail, "eeeee");

    console.log(existingEmail, "exiiss");

    if (existingEmail.status == 1 && existingEmail.result) {
      data.message = "Email already exists";
      data.status = 0;
      return res.status(200).send(data);
    }

    const riderObj = {
      firstName,
      lastName,
      phone: phone_Number,
      altPhone: altPhone,
      email: email,
      status: status == "active" ? 1 : 0,
      updatedAt: new Date(),
    };

    if (userProfileImg) {
      riderObj.image = userProfileImg;
    }

    console.log(userProfileImg, "userProfileImg");

    // if (req.files) {
    //     const riderProfile = req.files.find(file => file.fieldname == 'riderProfileImg');
    //     console.log(riderProfile, 'riderProfileIMag232');
    //     if (riderProfileImg != 'same' && riderProfile) {
    //         console.log(riderProfile.path, 'riderProfile.path');

    //         riderObj.riderProfileImg = riderProfile.path;
    //     }
    // }

    if (req.processedImages && req.processedImages.length > 0) {
      const riderProfile = req.processedImages.find(
        (img, idx) => req.files[idx].fieldname == "userProfileImg"
      );
      if (userProfileImg != "same" && riderProfile) {
        riderObj.image = riderProfile.webp || riderProfile.original;
      }
    }

    console.log(riderObj, "riderObj");

    let result;

    if (_id) {
      result = await updateOneDocument(
        user,
        { _id: new ObjectId(_id) },
        riderObj
      );
      if (result.status == 1) {
        data.status = 1;
        data.message = "User updated successfully";
        data.result = result.data;
      }
    } else {
      riderObj.createdAt = new Date();
      result = await insertDocument(user, riderObj);
      if (result.status == 1) {
        data.status = 1;
        data.message = "User added successfully";
        data.result = result.data;
      }
    }

    return res.status(200).send(data);
  } catch (error) {
    data.message = "Server Error";
    data.error = error.message;
    console.log("Error in addEditRider:", error);
    return res.status(400).send(data);
  }
};

const getUserList = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 50,
      sortField = "createdAt",
      sortOrder = "desc",
      search = "",
      status = 1
    } = req.body;


    console.log(status)

    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;
    const sortDir = sortOrder === "asc" ? 1 : -1;

    const matchStage = {
      status: status,
    };

    // if (search) {
    //   matchStage.$or = [
    //     { firstName: { $regex: search, $options: "i" } },
    //     { lastName: { $regex: search, $options: "i" } },
    //     { email: { $regex: search, $options: "i" } },
    //     // { "phone.number": { $regex: search, $options: "i" } },
    //     {
    //       $expr: {
    //         $regexMatch: {
    //           input: { $toString: "$phone.number" },
    //           regex: search,
    //           options: "i"
    //         }
    //       }
    //     },
    //     {
    //       $expr: {
    //         $regexMatch: {
    //           input: { $concat: ["$firstName", " ", "$lastName"] },
    //           regex: search,
    //           options: "i"
    //         }
    //       }
    //     }
    //   ];


    // }

    // if (search) {
    //   const normalizeSearch = search.replace(/\D/g, "");

    //   matchStage.$or = [
    //     { firstName: { $regex: search, $options: "i" } },
    //     { lastName: { $regex: search, $options: "i" } },
    //     { email: { $regex: search, $options: "i" } },
    //     {
    //       $expr: {
    //         $regexMatch: {
    //           input: {
    //             $toString: "$phone.number"
    //           },
    //           regex: normalizeSearch || search,
    //           options: "i"
    //         }
    //       }
    //     },

    //     {
    //       $expr: {
    //         $regexMatch: {
    //           input: { $concat: ["$firstName", " ", "$lastName"] },
    //           regex: search,
    //           options: "i",
    //         },
    //       },
    //     },
    //   ];
    // }

    // ...inside the if (search) block...
    if (search) {
      const normalizeSearch = search.replace(/\D/g, "");


      const isNumericSearch = !isNaN(parseInt(normalizeSearch));

      const orConditions = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },

        {
          $expr: {
            $regexMatch: {
              input: { $toString: "$phone.number" },
              regex: normalizeSearch || search,
              options: "i",
            },
          },
        },

        {
          "phone.number": isNumericSearch ? parseInt(normalizeSearch) : { $exists: false }
        },
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ["$firstName", " ", "$lastName"] },
              regex: search,
              options: "i",
            },
          },
        },
      ];

      matchStage.$or = orConditions;
    }



    const sortKey = sortField == "phoneNumber" ? "phone.number" : sortField;
    console.log("status", matchStage)
    const pipeline = [
      { $match: matchStage },
      {
        $project: {
          firstName: 1,
          lastName: 1,
          phoneNumber: "$phone.number",
          altPhoneNumber: "$altPhone.altnumber",
          status: 1,
          email: 1,
          phone: 1,
          altPhone: 1,
          image: 1,
          createdAt: 1
        },
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $facet: {
          list: [
            { $sort: { [sortKey]: sortDir } },
            { $skip: skip },
            { $limit: limit },
          ],
          totalCount: [{ $count: "count" }],
        },
      },

    ];

    const aggregationResult = await getAggregation(user, pipeline);

    if (aggregationResult.status == 1) {
      const list = aggregationResult.result[0]?.list || [];
      const total = aggregationResult.result[0]?.totalCount[0]?.count || 0;

      return res.send({
        status: 1,
        message: "User fetched successfully",
        result: {
          list,
          total,
          currentPage: page,
          totalPages: Math.ceil(total / limit),
        },
      });
    } else {
      return res.send({
        message: "No data found",
        result: {
          list: [],
          total: 0,
          currentPage: page,
          totalPages: 0,
        },
      });
    }
  } catch (error) {
    return res.send({
      message: "Server Error",
      error: error.message,
    });
  }
};

// const getUserList = async (req, res) => {
//   try {
//     let {
//       page = 1,
//       limit = 50,
//       sortField = "createdAt",
//       sortOrder = "desc",
//       search = "",
//     } = req.body;

//     page = parseInt(page);
//     limit = parseInt(limit);
//     const skip = (page - 1) * limit;
//     const sortDir = sortOrder === "asc" ? 1 : -1;

//     const matchStage = {
//       status: { $ne: 0 },
//     };

//     // 🔍 Debug incoming request
//     console.log("=== Incoming Request ===");
//     console.log("Page:", page, "Limit:", limit);
//     console.log("Sort Field:", sortField, "Sort Order:", sortOrder);
//     console.log("Search (raw):", search);

//     if (search) {
//       const normalizeSearch = search.replace(/\D/g, "");

//       console.log("Normalized Search:", normalizeSearch);

//       matchStage.$or = [
//         { firstName: { $regex: search, $options: "i" } },
//         { lastName: { $regex: search, $options: "i" } },
//         { email: { $regex: search, $options: "i" } },
//         {
//           $expr: {
//             $regexMatch: {
//               input: { $toString: "$phone.number" },
//               regex: normalizeSearch || search,
//               options: "i",
//             },
//           },
//         },
//         {
//           $expr: {
//             $regexMatch: {
//               input: { $concat: ["$firstName", " ", "$lastName"] },
//               regex: search,
//               options: "i",
//             },
//           },
//         },
//       ];

//       // 🔍 Debug final $or condition
//       console.log("Final $or Condition:", JSON.stringify(matchStage.$or, null, 2));
//     }

//     // Handle nested phone.number sorting
//     const sortKey = sortField == "phoneNumber" ? "phone.number" : sortField;

//     const pipeline = [
//       { $match: matchStage },
//       {
//         $project: {
//           firstName: 1,
//           lastName: 1,
//           phoneNumber: "$phone.number",
//           altPhoneNumber: "$altPhone.altnumber",
//           status: 1,
//           email: 1,
//           phone: 1,
//           altPhone: 1,
//           image: 1,
//         },
//       },
//       {
//         $facet: {
//           list: [
//             { $sort: { [sortKey]: sortDir } },
//             { $skip: skip },
//             { $limit: limit },
//           ],
//           totalCount: [{ $count: "count" }],
//         },
//       },
//     ];

//     // 🔍 Debug aggregation pipeline
//     console.log("Final Aggregation Pipeline:", JSON.stringify(pipeline, null, 2));

//     const aggregationResult = await getAggregation(user, pipeline);

//     // 🔍 Debug aggregation result (just first few records)
//     if (aggregationResult.status == 1) {
//       console.log("Aggregation Success. Total:", aggregationResult.result[0]?.totalCount[0]?.count || 0);
//       console.log("Sample Result:", aggregationResult.result[0]?.list?.[0]);
//     } else {
//       console.log("Aggregation returned no data.");
//     }

//     if (aggregationResult.status == 1) {
//       const list = aggregationResult.result[0]?.list || [];
//       const total = aggregationResult.result[0]?.totalCount[0]?.count || 0;

//       return res.send({
//         status: 1,
//         message: "User fetched successfully",
//         result: {
//           list,
//           total,
//           currentPage: page,
//           totalPages: Math.ceil(total / limit),
//         },
//       });
//     } else {
//       return res.send({
//         message: "No data found",
//         result: {
//           list: [],
//           total: 0,
//           currentPage: page,
//           totalPages: 0,
//         },
//       });
//     }
//   } catch (error) {
//     console.error("❌ API Error:", error);
//     return res.send({
//       message: "Server Error",
//       error: error.message,
//     });
//   }
// };


const deleteUsers = async (req, res) => {
  const data = {
    status: 0,
    message: "Something went wrong",
  };
  try {
    const { id } = req.body;

    // result = await updateOneDocument(
    //   user,
    //   { _id: new ObjectId(id) },
    //   { status: "0" }
    // );
    result = await deleteDocument(
      user,
      { _id: new ObjectId(id) }

    );

    if (result.status == 1) {
      data.status = 1;
      data.message = "User deleted successfully";
    }
    return res.send(data);
  } catch (error) {
    data.message = "Server Error";
    data.error = error.message;

    return res.send(data);
  }
};

const userDetail = async (req, res) => {
  const data = {
    status: 0,
    message: "Something went wrong",
  };
  try {
    const { id } = req.body;

    result = await getOneDocument(user, { _id: new ObjectId(id) }, {}, {});

    if (result.status == 1) {
      data.status = 1;
      data.message = "User Detail";
      data.data = result.result;
    }
    return res.send(result);
  } catch (error) {
    data.message = "Server Error";
    data.error = error.message;

    return res.send(data);
  }
};

const userOrders = async (req, res) => {
  const data = {
    status: 0,
    message: "Something went wrong",
  };
  try {
    const { id } = req.body;

    const getAgg = await getAggregation(orders, [
      {
        $match: { userId: new ObjectId(id) },
      },
      {
        $project: {
          orderId: 1,
          _id: 1, // Include order_id
          createdAt: 1, // Include order_date (as createdAt)
          "seriesModelName": "$variant.seriesModelName", // Include seriesModelName from variant
          "name": "$variant.name",
          "modelImage": "$variant.modelData.modelImage", // Include name from variant
          evaluatedValue: 1, // Include evaluatedValue from pickUpAddress
          status: 1, // Include status
        },
      },
    ]);



    if (result.status == 1) {
      data.status = 1;
      data.message = "User Detail";
      data.result = getAgg.result;
    }
    return res.send(data);
  } catch (error) {
    data.message = "Server Error";
    data.error = error.message;

    return res.send(data);
  }
};

const userPickupAddress = async (req, res) => {
  const data = {
    status: 0,
    message: "Something went wrong",
  };
  try {
    const { id } = req.body;

    result = await getDocument(address, { userId: new ObjectId(id) }, {}, {});

    if (result.status == 1) {
      data.status = 1;
      data.message = "User Pickup Adress";
      data.data = result.result;
    }
    return res.send(result);
  } catch (error) {
    data.message = "Server Error";
    data.error = error.message;

    return res.send(data);
  }
};

module.exports = {
  addUser,
  getUserList,
  deleteUsers,
  userDetail,
  userOrders,
  userPickupAddress,
};
