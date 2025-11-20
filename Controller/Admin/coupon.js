//"use strict";

var mongoose = require("mongoose");
var moment = require("moment");

const {
  getOneDocument,
  insertDocument,
  updateAllDocument,
  getAggregation,
  Count,
  updateOneDocument
} = require("../../Model/dbQuery");

const coupon = require("../../Schema/coupon.schema.js");
const users = require("../../Schema/users.schema.js");
const rider = require("../../Schema/rider.schema.js");
const orders = require("../../Schema/orders.schema.js");
const cart = require("../../Schema/cart.schema.js");

const saveCoupon = async function (req, res) {
  try {
    var data = {
      usage: {},
    };

    // Map form fields to API data
    data.name = req.body.couponName;
    data.code = req.body.couponCode;
    data.amount = req.body.flatAmount ? Number(req.body.flatAmount) : null; // Convert flat amount to number, allow null if empty
    data.status = req.body.status === 'active' ? 1 : 0; // Map 'active' to 1, 'inactive' to 0

    // Update existing coupon
    if (req.body._id) {
      // Check for existing coupon with same name, excluding current _id
      const updateExistName = await getOneDocument(
        coupon,
        {
          _id: { $ne: req.body._id },
          name: req.body.couponName,
          status: 1,
        },
        {},
        {}
      );
      if (updateExistName && updateExistName.status == 1) {
        return res.send({ status: 2, message: "Coupon Name must be unique" });
      }

      // Check for existing coupon with same code, excluding current _id
      const updateExistCode = await getOneDocument(
        coupon,
        {
          _id: { $ne: req.body._id },
          code: req.body.couponCode,
          status: 1,
        },
        {},
        {}
      );
      if (updateExistCode && updateExistCode.status == 1) {
        return res.send({ status: 2, message: "Coupon Code must be unique" });
      }

      const result = await updateAllDocument(
        coupon,
        { _id: req.body._id },
        data
      );
      if (result.status === false) {
        return res.status(400).send({ message: "Error updating coupon" });
      } else {
        return res.send(result.doc);
      }
    } else {
      // Create new coupon
      // Check for existing coupon with same name
      const existName = await getOneDocument(
        coupon,
        {
          name: req.body.couponName,
          status: 1,
        },
        {},
        {}
      );
      console.log(existName, "existNameexistName");

      if (existName && existName.status == 1) {
        return res.send({
          status: false,
          message: "Coupon Name must be unique",
        });
      }

      // Check for existing coupon with same code
      const existCode = await getOneDocument(
        coupon,
        {
          code: req.body.couponCode,
          status: 1,
        },
        {},
        {}
      );
      console.log(existCode, "existCodeexistCode");

      if (existCode && existCode.status == 1) {
        return res.send({
          status: false,
          message: "Coupon Code must be unique",
        });
      }

      console.log(data);
      const result = await insertDocument(coupon, data);
      return res.send({
        message: "Coupon added successfully",
        status: true,
        doc: result,
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: "Something went wrong" });
  }
};

const getCouponList = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      sortField = "createdAt",
      sortOrder = "desc",
      search = "",
    } = req.body;

    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;
    const sortDir = sortOrder === "asc" ? 1 : -1;

    const matchStage = {
      status: { $ne: 0 },
    };

    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
      ];
    }
    const sortKey = sortField;

    // Handle nested phone.number sorting

    const pipeline = [
      { $match: matchStage },
      {
        $project: {
          name: 1,
          code: 1,
          amount: 1,
          status: 1,
        },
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

    const aggregationResult = await getAggregation(coupon, pipeline);

    if (aggregationResult.status == 1) {
      const list = aggregationResult.result[0]?.list || [];
      const total = aggregationResult.result[0]?.totalCount[0]?.count || 0;

      return res.send({
        status: 1,
        message: "Coupon fetched successfully",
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

const couponDelete = async (req, res) => {
  let data = {}
  try {

    const { id } = req.body


    const deleteCoupon = await updateOneDocument(coupon, { _id: new mongoose.Types.ObjectId(id) }, { status: 0 })

    if (deleteCoupon && deleteCoupon.status == 1) {

      data.message = "coupon deleted successfully"
      data.status = 1
      res.send(data)

    } else {
      data.message = "something went wrong"
      data.status = 0
      res.send(data)
    }


  } catch (bug) {
    console.log("bug found in coupon delete", bug)
    data.message = "something went wrong"
    data.status = 0
    res.send(data)
  }
}

// const 
const dashBoardCoount = async (req, res) => {
  try {

    const { today = '' } = req.body

    let cond = {}  // all orders
    let cond1 = { status: 1 }  // pending orders
    let cond2 = { status: 2 }  // riders assigned orders count
    let con6 = { status: 6 }
    let cond7 = { status: 7 }
    let cond8 = { status: 8 }
    let cond9 = { status: 9 }
    let incompletedCond = {}


    if (today && today != '') {
      cond['pickUpDate'] = today
      cond1['pickUpDate'] = today
      cond2['pickUpDate'] = today
      con6['pickUpDate'] = today
      cond7['pickUpDate'] = today
      cond8['pickUpDate'] = today
      cond9['pickUpDate'] = today
      incompletedCond['pickUpDate'] = today
    }



    const [ordersCount, PendingOrdersCount, RiderAssignedOrdersCount, CancelledOrdersCount, CompletedOrdersCount, FailedOrdersCount, returnOrdersCount, inCompletedCount] = await Promise.all([

      Count(orders, cond),
      // Count(orders, {}),
      Count(orders, cond1),
      Count(orders, cond2),
      Count(orders, con6),
      Count(orders, cond7),
      Count(orders, cond8),
      Count(orders, cond9),
      Count(cart, incompletedCond),

    ])


    res.send({

      ordersCount,
      PendingOrdersCount,
      RiderAssignedOrdersCount,
      CancelledOrdersCount,
      CompletedOrdersCount,
      FailedOrdersCount,
      returnOrdersCount,
      inCompletedCount
    })
  } catch (bug) {
    console.log("bug found in dashboard count", bug)
  }
}

const getCoupon = async (req, res) => {
  let data = {}
  try {


    const { id } = req.body

    const getCouponData = await getOneDocument(coupon, { _id: new mongoose.Types.ObjectId(id) })


    if (getCouponData && getCouponData.status == 1) {

      data.status = 1
      data.message = 'retrived successfully'
      data.result = getCouponData.result

      res.send(data)


    } else {
      data.status = 0
      data.message = ' not retrived successfully'
      data.result = []

      res.send(data)
    }

  } catch (bug) {
    console.log("bug found in get coupon", bug)
    data.status = 0
    data.message = 'something went wrong'
    // data.result = []

    res.send(data)
  }

}
module.exports = {
  getCoupon,
  couponDelete,
  saveCoupon,
  getCouponList,
  dashBoardCoount
};
