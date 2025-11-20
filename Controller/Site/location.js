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



const cityList = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { search, skip, limit } = req.body;

        let condition = { status: 1 };

        if (search && search != "") {
            condition["name"] = { $regex: search, $options: "i" };
        }

        let cityListPipeline = [
            {
                $match: condition,
            },
            {
                $skip: skip,
            },
            {
                $limit: limit,
            },
            {
                $sort: { sortOrder: 1 }
            }
        ];

        const citylist = await getAggregation(state, cityListPipeline);

        // console.log(citylist)
        if (citylist && citylist.status == 1) {
            data.message = "city retrived successfully";
            data.result = citylist.result;
            data.status = 1;
            // data.count = count

            res.send(data);
        } else {
            data.message = "something went wrong";
            data.result = [];
            data.status = 0;
            res.send(data);
        }
    } catch (bug) {
        console.error("bug found in cityList api", bug);
    }
};

const pincodeList = async (req, res) => {
    const { stateId } = req.body;
    // search
    let data = {
        status: 0,
    };

    // if (!search && search == "") {
    //     data.message = "search should not be empty"
    //     data.status = 0

    //     data.result = []

    //     res.send(data)

    //     return;
    // }
    try {
        const pincodePipeLine = [
            {
                $match: { _id: new mongoose.Types.ObjectId(stateId) },
            },
            {
                $lookup: {
                    from: "district",
                    let: { stateId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$parent_id", "$$stateId"] },
                                status: 1,
                            },
                        },
                        {
                            $lookup: {
                                from: "pincodes",
                                let: { districtId: "$_id" },
                                pipeline: [
                                    {
                                        $match: {
                                            $expr: { $eq: ["$parent_id", "$$districtId"] },
                                            status: 1,
                                        },
                                    },
                                ],
                                as: "pincodes",
                            },
                        },
                        {
                            $unwind: "$pincodes",
                        },
                        // {
                        //     $match: {
                        //         $or: [{ 'pincodes.name': { $regex: search, $options: 'i' } }, { 'pincodes.code': { $regex: search, $options: 'i' } }]

                        //     }
                        // },
                        {
                            $replaceRoot: { newRoot: "$pincodes" },
                        },
                    ],
                    as: "allPincodes",
                },
            },
            {
                $project: {
                    _id: 0,
                    pincodes: "$allPincodes",
                },
            },
        ];

        const getPinCode = await getAggregation(state, pincodePipeLine);

        if (
            getPinCode &&
            getPinCode.result &&
            getPinCode.result.length > 0 &&
            getPinCode.result[0] &&
            getPinCode.result[0].pincodes &&
            getPinCode.result[0].pincodes.length > 0
        ) {
            data.message = "pin code retrived successfully";
            data.status = 1;

            data.result = getPinCode.result[0].pincodes;

            res.send(data);
        } else {
            data.message = "pin code not found";
            data.status = 0;

            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        data.message = "pin code not found";
        data.status = 0;

        data.error = bug;
        console.log("bug found in", bug);
        res.send(data);
    }
};



module.exports = {
    cityList,
    pincodeList

}