const { default: mongoose } = require("mongoose");
const { userImage } = require("../../Config/configServer");
const {
  getAggregation,
  Count,
  getOneDocument,
  updateOneDocument,
  insertDocument,
  deleteDocument,
} = require("../../Model/dbQuery");
const orders = require("../../Schema/orders.schema");
const rider = require("../../Schema/rider.schema");
const moment = require("moment");
const { updateOne } = require("../../Schema/gadgets.schema");
const cart = require("../../Schema/cart.schema");
const answers = require("../../Schema/answers.schema");
const questions = require("../../Schema/questions.schema");
const variant = require("../../Schema/variant.schema");
const EventEmitter = require("events");
const {
  smsgatewayHubOrderFailed,
  smsgatewayHubOrderConfirmation,
} = require("../../Middleware/smsGatewayHub");
const settings = require("../../Schema/settings.schema");
const pincodes = require("../../Schema/pincode.schema");
const state = require("../../Schema/state.schema");

const eventEmitter = new EventEmitter();

const ordersList = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    let {
      page = 1,
      limit = 50,
      sortField = "createdAt",
      sortOrder = "desc",
      search = "",
      status,
      today,
      dateFrom,
      dateTo,
      gadgetIds,
      brandIds,
      city,
    } = req.body;

    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;
    const sortDir = sortOrder === "asc" ? 1 : -1;

    let condition = { status: { $in: status } };

    if (today) {
      condition["pickUpDate"] = today;
    }

    if (dateFrom && dateTo) {
      condition["pickUpDate"] = {
        $gte: dateFrom,
        $lte: dateTo,
      };
    } else if (dateFrom) {
      condition["pickUpDate"] = { $gte: dateFrom };
    } else if (dateTo) {
      condition["pickUpDate"] = { $lte: dateTo };
    }

    if (gadgetIds && typeof gadgetIds === "string" && gadgetIds.trim() !== "") {
      condition["variant.modelData.gadgetData._id"] = gadgetIds;
    }

    // Add brand filter (expects single ID)
    if (brandIds && typeof brandIds === "string" && brandIds.trim() !== "") {
      condition["variant.modelData.brandData._id"] =
        brandIds;
    }

    // Add city filter (expects string)
    if (city && city.trim() !== "") {
      condition["pickUpAddress.pincode"] = parseInt(city.trim());
    }
    // if (search) {
    //     condition['$or'] = [
    //         {
    //             orderId: { $regex: { search }, $options: 'i' }
    //         },
    //         // {
    //         //     orderId: { $regex: { search }, $options: 'i' }
    //         // },
    //     ]
    //     // condition['orderId'] =
    // }
    const orderListPipeLine = [
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "users",
          let: { userId: "$userId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$userId"],
                },
              },
            },
          ],
          as: "userData",
        },
      },
      {
        $unwind: { path: "$userData", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          orderId: 1,
          answeredId: 1,
          status: 1,
          statusValue: {
            $switch: {
              branches: [
                { case: { $eq: ["$status", 1] }, then: "Open Orders" },
                { case: { $eq: ["$status", 2] }, then: "Inprogress" },
                { case: { $eq: ["$status", 6] }, then: "Cancelled" },
                { case: { $eq: ["$status", 7] }, then: "Completed" },
                { case: { $eq: ["$status", 8] }, then: "Failed" },
                { case: { $eq: ["$status", 9] }, then: "Returned" },
              ],
              default: "Pending",
            },
          },
          hasRiderAssigned: 1,
          userId: 1,
          variantId: "$variant._id",
          modelId: "$variant.modelData._id",
          modelName: "$variant.modelData.modelName",
          modelSlug: "$variant.modelData.modelSlug",
          modelImage: "$variant.modelData.modelImage",
          gadgetId: "$variant.modelData.gadgetData._id",
          gadgetName: "$variant.modelData.gadgetData.gadgetName",
          gadgetSlug: "$variant.modelData.gadgetData.slug",
          gadgetImage: "$variant.modelData.gadgetData.gadgetImage",
          brandId: "$variant.modelData.brandData._id",
          brandName: "$variant.modelData.brandData.brandName",
          brandSlug: "$variant.modelData.brandData.slug",
          brandImage: "$variant.modelData.brandData.brandImage",
          seriesModelName: "$variant.seriesModelName",
          variantname: "$variant.name",
          minValue: "$variant.minValue",
          maxValue: "$variant.maxValue",
          variantSlug: "$variant.variantSlug",
          pickUpAddress: 1,
          pincode: "$pickUpAddress.pincode",
          pickUpDate: 1,
          pickUpSlot: 1,
          firstName: "$userData.firstName",
          lastName: "$userData.lastName",
          state: "$userData.state",
          pinCodeName: "$userData.pinCodeName",
          userImage: "$userData.image",
          pickUpSlot: 1,
          pickUpSlot: 1,
          createdAt: 1,
          evaluatedValue: 1,
          paidAmount: 1,
          returnedData: 1,
          retrivedData: 1,
          riderId: 1,
          updatedAt: 1,
          IMEI_Number: 1
        },
      },
      {
        $lookup: {
          let: { id: "$riderId" },
          from: "rider",
          pipeline: [
            {
              $match: {
                $expr: {
                  $cond: [
                    { $ne: ["$$id", null] }, // if riderId is not null
                    { $eq: ["$_id", "$$id"] }, // do match
                    false, // else don't match anything
                  ],
                },
              },
            },
          ],
          as: "riderData",
        },
      },
      {
        $unwind: { path: "$riderData", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          orderId: 1,
          answeredId: 1,
          status: 1,
          statusValue: {
            $switch: {
              branches: [
                { case: { $eq: ["$status", 1] }, then: "Open Orders" },
                { case: { $eq: ["$status", 2] }, then: "Inprogress" },
                { case: { $eq: ["$status", 6] }, then: "Cancelled" },
                { case: { $eq: ["$status", 7] }, then: "Completed" },
                { case: { $eq: ["$status", 8] }, then: "Failed" },
                { case: { $eq: ["$status", 9] }, then: "Returned" },
              ],
              default: "Pending",
            },
          },
          hasRiderAssigned: 1,
          userId: 1,
          variantId: 1,
          modelId: 1,
          modelName: 1,
          modelSlug: 1,
          modelImage: 1,
          gadgetId: 1,
          gadgetName: 1,
          gadgetSlug: 1,
          gadgetImage: 1,
          brandId: 1,
          brandName: 1,
          brandSlug: 1,
          brandImage: 1,
          seriesModelName: 1,
          variantname: 1,
          minValue: 1,
          maxValue: 1,
          variantSlug: 1,
          pickUpAddress: 1,
          pincode: 1,
          pickUpDate: 1,
          pickUpSlot: 1,
          firstName: 1,
          lastName: 1,
          state: 1,
          pinCodeName: 1,
          userImage: 1,
          pickUpSlot: 1,
          pickUpSlot: 1,
          createdAt: 1,
          evaluatedValue: 1,
          paidAmount: 1,
          returnedData: 1,
          retrivedData: 1,
          riderId: 1,
          riderName: "$riderData.riderName",
          updatedAt: 1,
          IMEI_Number: 1
        },
      },
      {
        $sort: { updatedAt: -1 },
      },
    ];

    if (search) {
      orderListPipeLine.push({
        $match: {
          $or: [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { variantname: { $regex: search, $options: "i" } },
            { brandName: { $regex: search, $options: "i" } },
            { gadgetName: { $regex: search, $options: "i" } },
            { modelName: { $regex: search, $options: "i" } },
            { orderId: { $regex: search, $options: "i" } },
            { pinCodeName: { $regex: search, $options: "i" } },
          ],
        },
      });
    }

    orderListPipeLine.push(
      {
        $skip: skip,
      },
      {
        $limit: limit,
      }
    );

    const [getOrdersList, getCount] = await Promise.all([
      getAggregation(orders, orderListPipeLine),
      Count(orders, condition),
    ]);

    if (getOrdersList && getOrdersList.status == 1) {
      data.message = "order list found";
      data.result = getOrdersList.result;
      (data.status = 1), (data.count = getCount), res.send(data);
    } else {
      data.message = "order list not found";
      data.result = [];
      data.status = 0;
      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in orders list", bug);
    data.message = "something went wrong";
    data.error = bug;
    data.status = 0;
    res.send(data);
  }
};




const viewOrders = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    const { _id } = req.body;

    const orderViewPipeLine = [
      {
        $match: { _id: new mongoose.Types.ObjectId(_id) },
      },
      {
        $lookup: {
          from: "users",
          let: { userId: "$userId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$userId"],
                },
              },
            },
          ],
          as: "userData",
        },
      },
      {
        $unwind: { path: "$userData", preserveNullAndEmptyArrays: true },
      },

      {
        $project: {
          _id: 1,
          orderId: 1,
          status: 1,
          hasRiderAssigned: 1,
          userId: 1,
          variantId: "$variant._id",
          modelId: "$variant.modelData._id",
          modelName: "$variant.modelData.modelName",
          modelName: "$variant.modelData.modelName",
          modelSlug: "$variant.modelData.modelSlug",
          modelImage: "$variant.modelData.modelImage",
          gadgetId: "$variant.modelData.gadgetData._id",
          gadgetName: "$variant.modelData.gadgetData.gadgetName",
          gadgetSlug: "$variant.modelData.gadgetData.slug",
          gadgetImage: "$variant.modelData.gadgetData.gadgetImage",
          brandId: "$variant.modelData.brandData._id",
          brandName: "$variant.modelData.brandData.brandName",
          brandSlug: "$variant.modelData.brandData.slug",
          brandImage: "$variant.modelData.brandData.brandImage",
          seriesModelName: "$variant.seriesModelName",
          variantname: "$variant.name",
          minValue: "$variant.minValue",
          maxValue: "$variant.maxValue",
          variantSlug: "$variant.variantSlug",
          pickUpAddress: 1,
          pickUpDate: 1,
          pickUpSlot: 1,
          firstName: "$userData.firstName",
          lastName: "$userData.lastName",
          state: "$userData.state",
          pinCodeName: "$userData.pinCodeName",
          userImage: "$userData.image",
          pickUpSlot: 1,
          pickUpSlot: 1,
          // updatedAt: 1,
          paidAmount: 1,
          customerDetails: 1,
          deviceDetails: 1,
          failedReason: 1,
          customerExpectationAmount: 1,
          failedComments: 1,
          signature: 1,
          createdAt: 1,
          evaluatedValue: 1,
          riderId: 1,
          summary: 1,
          history: 1,
          couponAmount: 1,
          couponCode: 1,
          couponName: 1,
          isCouponApplied: 1,
          returnReason: "$returnedData.returnReason",
          returnBy: "$returnedData.returnBy",
          returnedByName: "$returnedData.returnedByName",
          canceledMessage: 1,
          cancelledComments: 1,
          cancelledReason: 1,
          answeredId: 1,
          IMEI_Number: 1
        },
      },
      {
        $lookup: {
          let: { id: "$riderId" },
          from: "rider",
          pipeline: [
            {
              $match: {
                $expr: {
                  $cond: [
                    { $ne: ["$$id", null] }, // if riderId is not null
                    { $eq: ["$_id", "$$id"] }, // do match
                    false, // else don't match anything
                  ],
                },
              },
            },
          ],
          as: "riderData",
        },
      },
      {
        $unwind: { path: "$riderData", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          orderId: 1,
          status: 1,
          hasRiderAssigned: 1,
          userId: 1,
          variantId: 1,
          modelId: 1,
          modelName: 1,
          modelName: 1,
          modelSlug: 1,
          modelImage: 1,
          gadgetId: 1,
          gadgetName: 1,
          gadgetSlug: 1,
          gadgetImage: 1,
          brandId: 1,
          brandName: 1,
          brandSlug: 1,
          brandImage: 1,
          seriesModelName: 1,
          variantname: 1,
          evaluatedValue: 1,
          minValue: 1,
          history: 1,
          maxValue: 1,
          variantSlug: 1,
          pickUpAddress: 1,
          pickUpDate: 1,
          pickUpSlot: 1,
          firstName: 1,
          lastName: 1,
          state: 1,
          pinCodeName: 1,
          userImage: 1,
          pickUpSlot: 1,
          pickUpSlot: 1,
          // updatedAt: 1,
          createdAt: 1,
          riderId: 1,
          paidAmount: 1,
          customerDetails: 1,
          deviceDetails: 1,
          failedReason: 1,
          customerExpectationAmount: 1,
          failedComments: 1,
          signature: 1,
          riderName: "$riderData.riderName",
          riderphoneNumber: "$riderData.phoneNumber",
          returnReason: 1,
          returnBy: 1,
          returnedByName: 1,
          summary: 1,
          answeredId: 1,
          cancelledComments: 1,
          cancelledReason: 1,
          canceledMessage: 1,
          couponAmount: 1,
          couponCode: 1,
          couponName: 1,
          isCouponApplied: 1,
          IMEI_Number: 1
        },
      },
    ];

    const orderView = await getAggregation(orders, orderViewPipeLine);

    if (orderView && orderView.status == 1) {
      data.message = "order data found";
      data.result = orderView.result[0];
      data.status = 1;

      res.send(data);
    } else {
      data.message = "ordernot found";
      data.result = [];
      data.status = 0;

      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in order view api", bug);
    data.message = "something went wrong";
    data.error = bug;
    data.status = 0;

    res.send(data);
  }
};

const getPincodeRiders = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    let { pincode } = req.body;

    const riderPipeLine = [
      {
        $match: { pincode: pincode },
      },
    ];

    const pinCodeRiderDoc = await getAggregation(rider, riderPipeLine);

    if (pinCodeRiderDoc && pinCodeRiderDoc.status == 1) {
      data.mesage = "riders found";
      data.status = 1;
      data.result = pinCodeRiderDoc.result;

      res.send(data);
    } else {
      data.mesage = `No Riders found for this picode ${pincode}  `;
      data.status = 0;
      data.result = [];

      res.send(data);
    }

    // res.send(pinCodeRiderDoc)
  } catch (bug) {
    data.mesage = "something went wrong";
    data.status = 0;
    data.error = bug;
    console.log(bug);
    res.send(data);
  }
};
const assgnRider = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    const { _id, riderId, riderName } = req.body;

    let updateData = {
      riderId,
    };

    const findorder = await getOneDocument(orders, {
      _id: new mongoose.Types.ObjectId(_id),
    });

    if (findorder && findorder.status == 1) {
      // let findindex = findorder.result.history.findIndex(x => x.status == 2)

      // if (findindex == -1) {

      findorder.result.history.push({
        message: "Rider Assigned",
        status: 2, //  it should be same as the status of order
        Date: moment(new Date()).format("DD/MM/YYYY"),
        riderName: riderName,
      });

      // } else {
      //     findorder.result.history[findindex] = {
      //         message: 'Rider Assigned',
      //         status: 2,   //  it should be same as the status of order
      //         Date: moment(new Date()).format('DD/MM/YYYY')

      //     }

      // }

      updateData.history = findorder.result.history;
      updateData.riderId = riderId;
      updateData.hasRiderAssigned = true;
      updateData.status = 2;
      // console.log("updateData", updateData)

      const updateOrder = await updateOneDocument(
        orders,
        { _id: new mongoose.Types.ObjectId(_id) },
        updateData
      );
      if (updateOrder && updateOrder.status == 1) {
        data.status = 1;
        data.message = "Rider Assigned Sucessfully";

        res.send(data);
      } else {
        data.status = 0;
        data.message = "Rider not Assigned";

        res.send(data);
      }
    } else {
      data.message = "order not found";

      res.send(data);
      return;
    }

    // res.send(findorder)
  } catch (bug) {
    data.status = 0;
    data.message = "something went wrong";
    data.error = bug;

    console.log("bug found in assignrider api", bug);
    res.send(data);
  }
};
const returnOrder = async (req, res) => {
  let data = {};
  try {
    const { _id, returnReason, returnedByName, returnedById } = req.body;

    let returnObj = {
      status: 9,
      returnedData: {
        returnReason: returnReason,
        returnBy: "Rider", //either admin or rider
        returnedByName: returnedByName, //either admin or rider name
        returnedById: returnedById, //either admin or rider _id
      },
    };

    const getOrderHis = await getOneDocument(orders, {
      _id: new mongoose.Types.ObjectId(_id),
    });

    getOrderHis.result.history.push({
      message: "Returned",
      status: 9, //  it should be same as the status of order
      Date: moment(new Date()).format("MM/DD/YYYY").toString(),
    });

    returnObj.history = getOrderHis.result.history;

    const updateReturnOrder = await updateOneDocument(
      orders,
      { _id: new mongoose.Types.ObjectId(_id) },
      returnObj
    );

    if (updateReturnOrder && updateReturnOrder.status == 1) {
      data.status = 1;
      data.message = "Order returned successfully";
      res.send(data);
    } else {
      data.status = 0;
      data.message = "Order not returned";
      res.send(data);
    }
  } catch (bug) {
    data.status = 0;
    data.message = "something went wrong";
    res.send(data);
    console.log("bug found in return order", bug);
  }
};

const retriveOrder = async (req, res) => {
  let data = {};
  try {
    const { _id } = req.body;

    let retriveOrderObj = {
      status: 2,
    };

    const updateRetriveOrder = await updateOneDocument(
      orders,
      { _id: new mongoose.Types.ObjectId(_id) },
      retriveOrderObj
    );

    const getOrderHis = await getOneDocument(orders, {
      _id: new mongoose.Types.ObjectId(_id),
    });

    retriveOrderObj.history = getOrderHis.result.history.push({
      message: "Retrived",
      status: 2, //  it should be same as the status of order
      Date: moment(new Date()).format("MM/DD/YYYY"),
    });

    if (updateRetriveOrder && updateRetriveOrder.status == 1) {
      data.status = 1;
      data.message = "Order retrived sucessfully";
      res.send(data);
    } else {
      data.status = 0;
      data.message = "Order not retrived";
      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in retrive order", bug);
    data.status = 0;
    data.message = "something went wrong";

    res.send(data);
  }
};

const incompleteOrder = async (req, res) => {
  let data = {};

  try {
    let {
      page = 1,
      limit = 50,
      sortField = "createdAt",
      sortOrder = "desc",
      search = "",
      today = "",
    } = req.body;

    let condition = {};
    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;
    const sortDir = sortOrder == "asc" ? 1 : -1;

    if (today && today != "") {
      const start = moment(today).startOf("day").toDate();
      const end = moment(today).endOf("day").toDate();

      condition["createdAt"] = { $gte: start, $lte: end };
      // condition["createdAt"] = moment(new Date(today));
    }

    const incompletOrdersPipeLine = [
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "users",
          let: { id: "$userId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$id"],
                },
              },
            },
          ],
          as: "userData",
        },
      },
      {
        $unwind: { path: "$userData" },
      },
      {
        $project: {
          firstName: "$userData.firstName",
          lastName: "$userData.lastName",
          pinCodeName: "$userData.pinCodeName",
          pincode: "$userData.pincode",
          phone: "$userData.phone.number",
          altPhone: "$userData.altPhone.altnumber",
          email: "$userData.email",
          userId: "$userData._id",
          modelName: "$model.modelName",
          modelSlug: "$model.modelSlug",
          modelImage: "$model.modelImage",
          modelId: "$model._id",
          gadgetName: "$model.gadgetData.gadgetName",
          gadgetslug: "$model.gadgetData.slug",
          gadgetImage: "$model.gadgetData.gadgetImage",
          gadgetId: "$model.gadgetData._id",
          brandId: "$model.brandData._id",
          brandName: "$model.brandData.brandName",
          brandImage: "$model.brandData.brandImage",
          brandSlug: "$model.brandData.slug",
          variantId: "$variant._id",
          variantName: "$variant.name",
          maxValue: "$variant.maxValue",
          minValue: "$variant.minValue",
          seriesModelName: "$variant.seriesModelName",
          variantSlug: "$variant.variantSlug",
          createdAt: 1,
          updatedAt: 1,
        },
      },
      { $sort: { [sortField]: sortDir } },
      { $skip: skip },
      { $limit: limit },
    ];

    if (search && search != "") {
      incompletOrdersPipeLine.push({
        $match: {
          $or: [
            {
              firstName: { $regex: search, $options: "i" },
            },
            {
              lastName: { $regex: search, $options: "i" },
            },
            {
              pinCodeName: { $regex: search, $options: "i" },
            },
            {
              pincode: { $regex: search, $options: "i" },
            },
            {
              modelName: { $regex: search, $options: "i" },
            },
            {
              seriesModelName: { $regex: search, $options: "i" },
            },
            {
              gadgetName: { $regex: search, $options: "i" },
            },
            {
              variantName: { $regex: search, $options: "i" },
            },
          ],
        },
      });
    }
    const [getIncompleteOrders, ordersCount] = await Promise.all([
      getAggregation(cart, incompletOrdersPipeLine),
      Count(cart, condition),
    ]);

    if (getIncompleteOrders && getIncompleteOrders.status == 1) {
      data.status = 1;
      data.mesage = "data retrived successfully";
      data.result = getIncompleteOrders.result;
      data.ordersCount = ordersCount;
      res.send(data);
    } else {
      data.status = 0;
      data.mesage = "data not found ";
      data.result = [];
      data.ordersCount = 0;
      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in incomplete order api", bug);

    data.status = 0;
    data.mesage = "something went wrong";
    data.error = bug;
    data.result = [];
    res.send(data);
  }
};
const answeredList = async (req, res) => {
  let data = {
    status: 0,
  };
  const { userId, tempUserKey, gadgetSlug, variantSlug, answeredId } = req.body;
  try {
    const getVariantData = await getOneDocument(variant, {
      variantSlug: variantSlug,
    });
    // console.log("--------------------------------------------------------")
    // console.log(variantSlug, getVariantData.result.modelData.thresholdCategory)
    // console.log("--------------------------------------------------------")
    let condition = {};
    if (answeredId) {
      condition._id = answeredId;
    } else {
      condition = {
        $or: [{ userId: userId }, { tempUserKey: userId }],
        gadgetSlug: gadgetSlug,
        variantSlug: variantSlug,
        status: 0,
      };
    }
    // thresholdCategory: ,
    // thresholdSubCategory: getVariantData.result.thresholdSubCategory,
    // if (getVariantData.result.modelData.thresholdCategory) {
    //     condition['thresholdCategory'] = getVariantData.result.modelData.thresholdCategory
    // }
    // if (getVariantData.result.modelData.thresholdSubCategory) {
    //     condition['thresholdSubCategory'] = getVariantData.result.modelData.thresholdSubCategory
    // }
    let checkAnsweredquestions = await getOneDocument(answers, condition);
    if (checkAnsweredquestions && checkAnsweredquestions.status == 1) {
      data.status = 1;
      data.message = "Already answers need to evaluate";
      data.result = checkAnsweredquestions.result;
      res.send(data);
      return;
    } else {
      let matchCondition = { "questionCategoryData.gadgetSlug": gadgetSlug };
      if (getVariantData.result.modelData.thresholdCategory) {
        matchCondition["thresholdCategory"] =
          getVariantData.result.modelData.thresholdCategory;
      }
      if (getVariantData.result.modelData.thresholdSubCategory) {
        matchCondition["thresholdSubCategory"] =
          getVariantData.result.modelData.thresholdSubCategory;
      }
      // console.log("-------------------matchCondition------------------------------------------------------")
      // console.log(matchCondition)
      // console.log("------------------------matchCondition-------------------------------------------------")
      let questionPipeLine = [
        {
          $match: matchCondition,
        },
        {
          $group: {
            _id: "$questionCategoryData._id",
            questionCategoryTitle: { $first: "$questionCategoryData.title" },
            questionCategoryOrder: {
              $first: "$questionCategoryData.questionCatOrder",
            },
            document: {
              $push: {
                _id: "$_id",
                title: "$title",
                subTitle: "$subTitle",
                questionOrder: "$questionOrder",
                selectionType: "$selectionType",
                displayType: "$displayType",
                parentQuestionSlugs: "$parentQuestionSlugs",
                thresholdCategory: "$thresholdCategory",
                thresholdSubCategory: "$thresholdSubCategory",
                parentOption: "$parentOption",
                hasParentDependency: "$hasParentDependency",
                slug: "$slug",
                options: "$options",
              },
            },
          },
        },
        {
          $project: {
            questionCategoryId: "$questionCategoryData._id",
            questionCategoryTitle: 1,
            questionCategoryOrder: 1,
            isAllQuestionAnwered: 1,
            document: 1,
          },
        },
        {
          $sort: {
            questionCategoryOrder: 1, // Sort ascending, use -1 for descending
          },
        },
        // {
        //     $project: {
        //         questionCategoryId: '$questionCategoryData._id',
        //         questionCatTitle
        //     }
        // }
      ];
      let questionList = await getAggregation(questions, questionPipeLine);
      if (questionList && questionList.status == 1) {
        let addAns = {
          tempUserKey,
          gadgetSlug,
          variantSlug,
          answered: questionList.result,
        };
        if (userId && userId != "") {
          addAns.userId = userId;
        }
        let addAnswers = await insertDocument(answers, addAns);
        data.status = 1;
        data.message = "Answerable questions found";
        data.result = addAnswers.result;
        res.send(data);
        return;
      } else {
        data.status = 0;
        data.message = "Questions not found";
        res.send(data);
        return;
      }
    }
  } catch (bug) {
    data.status = 0;
    data.message = "something went wrong";
    data.error = bug;
    res.send(data);
    console.log("bug found in answered list", bug);
    return;
  }
};
const updateAnswers = async (req, res) => {
  let data = {
    status: 0,
  };
  try {
    let {
      answerId,
      answered,
      completedQuestionCategories,
      totalValueToReduce,
      gadgetSlug,
      variantSlug,
      isAllQuestionAnwered,
    } = req.body;
    let getVarinatData;
    let updateAnswersObj = {
      totalValueToReduce,
      completedQuestionCategories,
      gadgetSlug,
      variantSlug,
    };

    const getAnswersDoc = await getOneDocument(answers, {
      _id: new mongoose.Types.ObjectId(answerId),
    });

    if (getAnswersDoc && getAnswersDoc.status == 1) {
      for (let questionId in answered) {
        for (let answerId in answered[questionId]) {
          for (let i = 0; i < getAnswersDoc.result.answered.length; i++) {
            if (questionId == getAnswersDoc.result.answered[i]._id) {
              for (
                let j = 0;
                j < getAnswersDoc.result.answered[i].document.length;
                j++
              ) {
                if (
                  answerId == getAnswersDoc.result.answered[i].document[j]._id
                ) {
                  getAnswersDoc.result.answered[i].document[j].selectedOptions =
                    [];

                  if (answered[questionId][answerId].length > 0) {
                    for (
                      let k = 0;
                      k < answered[questionId][answerId].length;
                      k++
                    ) {
                      for (
                        let l = 0;
                        l <
                        getAnswersDoc.result.answered[i].document[j].options
                          .length;
                        l++
                      ) {
                        let selectedOptions = getAnswersDoc.result.answered[
                          i
                        ].document[j].options.filter(
                          (x) => x.key == answered[questionId][answerId][k]
                        );

                        //

                        if (selectedOptions.length > 0) {
                          if (
                            getAnswersDoc.result.answered[i].document[j]
                              .selectedOptions.length > 0
                          ) {
                            // Check if the key already exists
                            const alreadyExists = getAnswersDoc.result.answered[
                              i
                            ].document[j].selectedOptions.some(
                              (option) => option.key === selectedOptions[0].key
                            );

                            if (!alreadyExists) {
                              getAnswersDoc.result.answered[i].document[
                                j
                              ].selectedOptions.push(selectedOptions[0]);
                            }
                          } else {
                            getAnswersDoc.result.answered[i].document[
                              j
                            ].selectedOptions.push(selectedOptions[0]);
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      // console.log(getAnswersDoc.result)
      // res.send(getAnswersDoc.result)
    } else {
      data.message = "Anweres were not found";

      res.send(data);
    }
    if (isAllQuestionAnwered) {
      getVarinatData = await getOneDocument(variant, {
        variantSlug: variantSlug,
      });

      if (
        getVarinatData.result.modelData.hasWarranty == false ||
        !getVarinatData.result.modelData.hasWarranty
      ) {
        if (
          getVarinatData.result.modelData.gadgetData.slug == "phone" ||
          getVarinatData.result.modelData.gadgetData.slug == "tablet"
        ) {
          console.log(getVarinatData.result.modelData.thresholdCategory);
          console.log(getVarinatData.result.modelData.thresholdSubCategory);
          if (
            (getVarinatData.result.modelData.thresholdCategory == "ios" &&
              getVarinatData.result.modelData.thresholdSubCategory ==
              "AMOLED") ||
            (getVarinatData.result.modelData.thresholdCategory == "android" &&
              getVarinatData.result.modelData.thresholdSubCategory ==
              "AMOLED") ||
            (getVarinatData.result.modelData.thresholdCategory == "android" &&
              getVarinatData.result.modelData.thresholdSubCategory == "LED")
          ) {
            let getMaxWarrantyPercentage = await getOneDocument(questions, {
              thresholdCategory:
                getVarinatData.result.modelData.thresholdCategory,
              thresholdSubCategory:
                getVarinatData.result.modelData.thresholdSubCategory,
              "questionCategoryData.gadgetSlug":
                getVarinatData.result.modelData.gadgetData.slug,
              "questionCategoryData.title": "Warranty",
            });

            let maxValue = Math.max(
              ...getMaxWarrantyPercentage.result.options.map((x) => x.score)
            );
            // console.log("totalValueToReduce", totalValueToReduce)
            totalValueToReduce = totalValueToReduce + maxValue;
          }
        } else {
          let getMaxWarrantyPercentage = await getOneDocument(questions, {
            thresholdCategory:
              getVarinatData.result.modelData.thresholdCategory,
            thresholdSubCategory:
              getVarinatData.result.modelData.thresholdSubCategory,
            "questionCategoryData.gadgetSlug":
              getVarinatData.result.modelData.gadgetData.slug,
            "questionCategoryData.title": "Warranty",
          });

          let maxValue = Math.max(
            ...getMaxWarrantyPercentage.result.options.map((x) => x.score)
          );
          // console.log("totalValueToReduce", totalValueToReduce)
          totalValueToReduce = totalValueToReduce + maxValue;
          console.log("it came here", totalValueToReduce);
        }
      }

      // console.log(getVarinatData.result.maxValue, evaluatedValue)
      if (totalValueToReduce >= 100) {
        data.evaluatedValue = getVarinatData.result.minValue || 0;
        data.variantData = getVarinatData.result;
        req.body.evaluatedValue = getVarinatData.result.minValue || 0;
      } else {
        // const evaluatedValue =
        //     getVarinatData.result.maxValue -
        //     parseInt(
        //         getVarinatData.result.maxValue * (totalValueToReduce / 100)
        //     ).toFixed(2);
        const evaluatedValue =
          Math.round(
            (getVarinatData.result.maxValue -
              parseInt(
                getVarinatData.result.maxValue * (totalValueToReduce / 100)
              )) /
            10
          ) * 10;
        data.evaluatedValue = evaluatedValue;
        data.variantData = getVarinatData.result;
        req.body.evaluatedValue = evaluatedValue || 0;
        // console.log("totalValueToReduce", totalValueToReduce, evaluatedValue)
      }

      // return

      // if (getVarinatData && getVarinatData.status == 1) {
      //     data.message = "Evaluated Value found"
      //     data.evaluatedValue = evaluatedValue
      //     data.status = 1
      //     res.send(data)
      //     return
      // } else {
      //     data.message = "Variant not found"
      //     res.send(data)
      //     return
      // }

      updateAnswersObj.isAllQuestionAnwered = isAllQuestionAnwered;
      eventEmitter.emit("updateReQuoteOrder", req.body);
    }

    updateAnswersObj.answered = getAnswersDoc.result.answered;

    // res.send(getAnswersDoc.result.answered)
    // res.send(updateAnswersObj)
    // res.send(getVarinatData)
    // }()
    const updateAsweres = await updateOneDocument(
      answers,
      { _id: answerId },
      updateAnswersObj
    );

    if (updateAsweres && updateAsweres.status == 1) {
      data.status = 1;
      data.message = "Answers updated successfully";

      console.log(data);

      res.send(data);
    } else {
      data.status = 0;
      data.message = "something went wrong";

      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in update answers", bug);
    data.status = 0;
    data.message = "something went wrong";
    data.error = bug;
    res.send(data);
  }
};

const reQuoteOrder = async (req, res) => {
  let data = {};
  try {
    const { _id, answeredId, paidAmount, adjustment } = req.body;

    let reQuoteObj = {};
    const getAnsDoc = await getOneDocument(answers, {
      _id: new mongoose.Types.ObjectId(answeredId),
    });
    let evaluationSummary = [];

    for (let i = 0; i < getAnsDoc.result.answered.length; i++) {
      let summaryValueObj = {
        questionCategoryTitle:
          getAnsDoc.result.answered[i].questionCategoryTitle,
        summary: [],
      };
      for (let j = 0; j < getAnsDoc.result.answered[i].document.length; j++) {
        for (
          let k = 0;
          k < getAnsDoc.result.answered[i].document[j].selectedOptions.length;
          k++
        ) {
          let obj = {
            question: getAnsDoc.result.answered[i].document[j].title,
            answer:
              getAnsDoc.result.answered[i].document[j].selectedOptions[k].name,
          };
          // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
          summaryValueObj.summary.push(obj);

          // console.log(obj)
        }
      }
      // console.log(summaryValueObj)
      evaluationSummary.push(summaryValueObj);
    }

    reQuoteObj.summary = evaluationSummary;
    reQuoteObj.paidAmount = paidAmount;
    reQuoteObj.adjustment = adjustment;
    reQuoteObj.hasRequoted = true;

    const requoteOrder = await updateOneDocument(
      orders,
      { _id: new mongoose.Types.ObjectId(_id) },
      reQuoteObj
    );

    if (requoteOrder && requoteOrder.status == 1) {
      data.status = 1;
      data.message = "Requoted Successfully";
      res.send(data);
    } else {
      data.status = 0;
      data.message = "Requoted not successfully";
      res.send(data);
    }
  } catch (bug) {
    console.log("bug found in requote order", bug);
    data.status = 0;
    data.message = "something went wrong";
    data.error = bug;
    res.send(data);
  }
};

eventEmitter.on("updateReQuoteOrder", async (data) => {
  try {
    // console.log(req.body.eba)

    const getOrders = await getOneDocument(orders, {
      answeredId: data.answerId,
    });

    getOrders.result.history.push(
      {
        message: "Order Requoted",
        status: getOrders.result.status,   //  it should be same as the status of order
        Date: moment(new Date()).format('DD/MM/YYYY'),
        requoteAmount: data.evaluatedValue


      },

    )

    console.log("getOrders", getOrders.result._id);

    let reQuoteObj = {};
    const getAnsDoc = await getOneDocument(answers, {
      _id: new mongoose.Types.ObjectId(data.answerId),
    });

    let evaluationSummary = [];

    for (let i = 0; i < getAnsDoc.result.answered.length; i++) {
      let summaryValueObj = {
        questionCategoryTitle:
          getAnsDoc.result.answered[i].questionCategoryTitle,
        summary: [],
      };
      for (let j = 0; j < getAnsDoc.result.answered[i].document.length; j++) {
        for (
          let k = 0;
          k < getAnsDoc.result.answered[i].document[j].selectedOptions.length;
          k++
        ) {
          let obj = {
            question: getAnsDoc.result.answered[i].document[j].title,
            answer:
              getAnsDoc.result.answered[i].document[j].selectedOptions[k].name,
          };
          // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
          summaryValueObj.summary.push(obj);

          // console.log(obj)
        }
      }
      // console.log(summaryValueObj)
      evaluationSummary.push(summaryValueObj);
    }

    // console.log("data.evaluatedValue", data.evaluatedValue)

    reQuoteObj.summary = evaluationSummary;
    reQuoteObj.evaluatedValue = data.evaluatedValue;
    reQuoteObj.history = getOrders.result.history

    // console.log("getOrders.result._id", getOrders.result._id)
    // reQuoteObj.adjustment = adjustment
    reQuoteObj.hasRequoted = true;

    if (getOrders && getOrders.status == 1) {
      let updateOrderRequote = await updateOneDocument(
        orders,
        { _id: new mongoose.Types.ObjectId(getOrders.result._id) },
        reQuoteObj
      );
      // console.log(updateOrderRequote)
    }
  } catch (bug) {
    console.log("bug found in event ", bug);
  }
  // console.log("orders", getOrders)
});
eventEmitter.on("updateSummary", async (data) => {
  try {
    // console.log(req.body.eba)

    const getOrders = await getOneDocument(orders, {
      answeredId: data.answerId,
    });

    let reQuoteObj = {};
    const getAnsDoc = await getOneDocument(answers, {
      _id: new mongoose.Types.ObjectId(data.answerId),
    });

    let evaluationSummary = [];

    for (let i = 0; i < getAnsDoc.result.answered.length; i++) {
      let summaryValueObj = {
        questionCategoryTitle:
          getAnsDoc.result.answered[i].questionCategoryTitle,
        summary: [],
      };
      for (let j = 0; j < getAnsDoc.result.answered[i].document.length; j++) {
        for (
          let k = 0;
          k < getAnsDoc.result.answered[i].document[j].selectedOptions.length;
          k++
        ) {
          let obj = {
            question: getAnsDoc.result.answered[i].document[j].title,
            answer:
              getAnsDoc.result.answered[i].document[j].selectedOptions[k].name,
          };
          // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
          summaryValueObj.summary.push(obj);

          // console.log(obj)
        }
      }
      // console.log(summaryValueObj)
      evaluationSummary.push(summaryValueObj);
    }

    console.log("data.evaluatedValue", data.evaluatedValue);

    reQuoteObj.summary = evaluationSummary;
    reQuoteObj.evaluatedValue = data.evaluatedValue;

    console.log("getOrders.result._id", getOrders.result._id);
    // reQuoteObj.adjustment = adjustment
    reQuoteObj.hasRequoted = true;

    if (getOrders && getOrders.status == 1) {
      let updateOrderRequote = await updateOneDocument(
        orders,
        { _id: new mongoose.Types.ObjectId(getOrders.result._id) },
        reQuoteObj
      );
      // console.log(updateOrderRequote)
    }
  } catch (bug) {
    console.log("bug foun in event ", bug);
  }
  // console.log("orders", getOrders)
});

const FailOrder = async (req, res) => {
  let data = {};
  try {
    const {
      _id,
      adminName,
      failedReason,
      failedComments,
      customerExpectationAmount,
    } = req.body;

    const getOrderDetails = await getOneDocument(orders, { _id: _id });

    getOrderDetails.result.history.push({
      message: "Order Failed",
      status: 8, //  it should be same as the status of order
      Date: moment(new Date()).format("DD/MM/YYYY"),
      riderName: adminName,
    });

    let failorderObj = {
      status: 8,
      canceledMessage: "Order cancelled by admin",
      history: getOrderDetails.result.history,
      failedReason,
      failedComments,
      customerExpectationAmount,
    };

    const updateFail = await updateOneDocument(
      orders,
      { _id: new mongoose.Types.ObjectId(_id) },
      failorderObj
    );

    if (updateFail && updateFail.status == 1) {
      await smsgatewayHubOrderFailed(
        getOrderDetails.result.pickUpAddress.mobNumber.number,
        getOrderDetails.orderId
      );
      // let eventData =
      eventEmitter.emit("updateSummary", {
        answeredId: getOrderDetails.result.answeredId,
      });
      data.status = 1;
      data.message = "Order Failed Successfully";
      res.send(data);
    } else {
      data.status = 0;
      data.message = "Order not failed ";
      res.send(data);
    }
  } catch (bug) {
    data.status = 0;
    data.message = "Something went wrong";
    data.error = bug;
    res.send(data);
    console.log("bug found in fail order api", bug);
  }
};

const reSchedule = async (req, res) => {
  let data = {};
  try {
    const { _id, adminName, pickUpDate, pickUpSlot } = req.body;

    let reScheduleObj = {
      pickUpDate,
      pickUpSlot,
      riderName: adminName,
      isRescheduled: true,
    };

    const getOrderDetails = await getOneDocument(orders, { _id: _id });

    getOrderDetails.result.history.push({
      message: "ReScheduled",
      status: getOrderDetails.result.status,
      slot: pickUpSlot, //  it should be same as the status of order
      Date: moment(new Date()).format("DD/MM/YYYY"),
    });
    reScheduleObj.history = getOrderDetails.result.history;
    const reScheduleOrder = await updateOneDocument(
      orders,
      { _id: new mongoose.Types.ObjectId(_id) },
      reScheduleObj
    );

    if (reScheduleOrder && reScheduleOrder.status == 1) {
      data.status = 1;
      data.message = "Reschedule completed";
      res.send(data);
    } else {
      data.status = 0;
      data.message = "Reschedule not completed";
      res.send(data);
    }
  } catch (bug) {
    data.status = 0;
    data.message = "Something went wrong";
    data.error = bug;
    res.send(data);
    console.log("bug found in reschedule api", bug);
  }
};
const cartDeatial = async (req, res) => {
  let data = {};

  try {
    let { _id } = req.body;
    const getCartData = await getOneDocument(cart, {
      _id: new mongoose.Types.ObjectId(_id),
    });

    if (getCartData && getCartData.status == 1) {
      data.status = 1;
      data.result = getCartData.result;
      data.message = "retrived  successfully";
      res.send(data);
    } else {
      data.status = 0;
      // data.result = getCartData.result
      data.message = "not retrived  successfully";
      res.send(data);
    }
  } catch (bug) {
    data.status = 0;
    // data.result = getCartData.result
    data.message = "something went wrong";
    res.send(data);
    console.log("bug found in cart details", bug);
  }
};
const bookOrder = async (req, res) => {
  let data = {
    status: 0,
  };
  try {
    const {
      userId,
      seriesId,
      variant,
      pickUpAddress,
      pickUpDate,
      pickUpSlot,
      answeredId,
      evaluatedValue,
      isCouponApplied,
      couponName,
      couponCode,
      couponAmount,
    } = req.body;

    const orderNumberDoc = await getOneDocument(settings, { alias: "general" });
    const orderNumber = orderNumberDoc.result.settings.orderNumber + 1;
    const orderId = "CP" + "0" + orderNumber;

    const getAnsDoc = await getOneDocument(answers, {
      _id: new mongoose.Types.ObjectId(answeredId),
    });

    let evaluationSummary = [];

    for (let i = 0; i < getAnsDoc.result.answered.length; i++) {
      let summaryValueObj = {
        questionCategoryTitle:
          getAnsDoc.result.answered[i].questionCategoryTitle,
        summary: [],
      };
      for (let j = 0; j < getAnsDoc.result.answered[i].document.length; j++) {
        for (
          let k = 0;
          k < getAnsDoc.result.answered[i].document[j].selectedOptions.length;
          k++
        ) {
          let obj = {
            question: getAnsDoc.result.answered[i].document[j].title,
            answer:
              getAnsDoc.result.answered[i].document[j].selectedOptions[k].name,
          };
          // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
          summaryValueObj.summary.push(obj);

          // console.log(obj)
        }
      }
      // console.log(summaryValueObj)
      evaluationSummary.push(summaryValueObj);
    }

    // console.log(evaluationSummary)
    let history = [
      {
        message: "Pickup Scheduled",
        status: 1, //  it should be same as the status of order
        Date: moment(new Date()).format("DD/MM/YYYY"),
        time: moment(new Date()).format('hh:mm A'),
        orderAmount: evaluatedValue,
        slot: pickUpSlot,
      },
    ];

    let orderDataObj = {
      orderId: orderId,
      userId: userId,
      seriesId: seriesId,
      variant: variant,
      pickUpAddress: pickUpAddress,
      pickUpDate: pickUpDate,
      pickUpSlot: pickUpSlot,
      answeredId: answeredId,
      evaluatedValue,
      summary: evaluationSummary,
      history,
      isCouponApplied,
      couponName,
      couponCode,
      couponAmount,
    };

    const checkValidPincode = await getOneDocument(pincodes, {
      code: pickUpAddress.pincode,
      status: 1,
    });

    if (checkValidPincode && checkValidPincode.status == 0) {
      data.message = "Service not available for " + pickUpAddress.pincode;

      res.send(data);
      return;
    }

    const addOrder = await insertDocument(orders, orderDataObj);

    await deleteDocument(cart, {
      userId: new mongoose.Types.ObjectId(userId),
      "variant._id": new mongoose.Types.ObjectId(variant._id)
    })

    if (addOrder && addOrder.status == 1) {
      eventEmitter.emit("deleteCart", {
        orderData: addOrder.result,
        orderNumber: orderNumber,
        order_id: orderNumberDoc.result._id,
      });
      await updateOneDocument(
        answers,
        {
          _id: answeredId,
        },
        { status: 0 }
      );

      const phoneNumber = pickUpAddress.mobNumber.number;
      await smsgatewayHubOrderConfirmation(
        phoneNumber,
        orderId,
        pickUpDate,
        pickUpSlot
      );
      data.message = "Order Booked Successfully";
      data.status = 1;
      data.result = addOrder.result;

      res.send(data);
    } else {
      data.message = "order not booked";
      data.status = 0;
      // data.order = addOrder.result

      res.send(data);
    }

    // const orderId = 'CP' + Date.now()
  } catch (bug) {
    data.message = "order not booked";
    data.status = 0;
    data.bug = bug;

    console.log("bug found in bookRderApi", bug);
    res.send(data);
  }
};

const pincodeListAll = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    const { search, skip = 0, limit = 50 } = req.body;

    // Build match condition for active pincodes
    let condition = { status: 1 };

    // Add search functionality for name and code fields
    if (search && search.trim() !== "") {
      condition["$or"] = [
        { "name": { $regex: search, $options: "i" } },
        { "code": { $regex: search, $options: "i" } }
      ];
    }

    // Build aggregation pipeline with search, sort, skip, and limit
    let pincodeListPipeline = [
      {
        $match: condition,
      },
      {
        $sort: { name: 1 } // Sort by name alphabetically
      },
      {
        $skip: parseInt(skip) // Skip specified number of documents
      },
      {
        $limit: parseInt(limit) // Limit results
      },
      {
        $project: {
          _id: 1,
          code: 1,
          name: 1,
          type: 1,
          slug: 1,
          parent_id: 1,
          createdAt: 1,
          updatedAt: 1
        }
      }
    ];

    // Get pincodes with pagination
    const pincodeList = await getAggregation(pincodes, pincodeListPipeline); // Note: using 'pincodes' collection

    // Get total count for pagination info (without skip/limit)
    const countPipeline = [
      {
        $match: condition,
      },
      {
        $count: "total"
      }
    ];

    const countResult = await getAggregation(pincodes, countPipeline);
    const totalCount = countResult?.result?.[0]?.total || 0;

    if (pincodeList && pincodeList.status == 1) {
      data.message = "Pincodes retrieved successfully";
      data.result = pincodeList.result;
      data.totalCount = totalCount;
      data.hasMore = (parseInt(skip) + parseInt(limit)) < totalCount;
      data.status = 1;
      res.send(data);
    } else {
      data.message = "No pincodes found";
      data.result = [];
      data.totalCount = 0;
      data.hasMore = false;
      data.status = 0;
      res.send(data);
    }
  } catch (bug) {
    console.error("Error in pincodeListAll API:", bug);
    data.message = "Something went wrong";
    data.result = [];
    data.totalCount = 0;
    data.hasMore = false;
    data.error = bug.message;
    res.status(500).send(data);
  }
};


module.exports = {
  bookOrder,
  cartDeatial,
  FailOrder,
  reSchedule,
  ordersList,
  viewOrders,
  getPincodeRiders,
  assgnRider,
  returnOrder,
  retriveOrder,
  incompleteOrder,
  answeredList,
  updateAnswers,
  reQuoteOrder,
  pincodeListAll
};
