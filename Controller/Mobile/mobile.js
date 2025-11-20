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
const coupon = require("../../Schema/coupon.schema");
const faq = require("../../Schema/faq.Schema");
const admins = require("../../Schema/administrator.schema");
const page = require("../../Schema/page.schema");
const { smsgatewayHubCancelRequest, smsgatewayHubOrderConfirmation, smsgatewayHubPaymentStatus } = require("../../Middleware/smsGatewayHub");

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

const gadgetList = async (req, res) => {
    const { skip, limit, deviceType = '', version = '' } = req.body;

    console.log(version, 'version')
    let data = {
        status: 0,
    };

    try {
        let condition = {};
        let matchingVersion = '1.0.7'
        let previousMatchVersion = '1.0.6'

        // let matchingVersion = '1.0.6.5'
        // let previousMatchVersion = '1.0.5.5'

        if (deviceType == 'ios' && matchingVersion == version) {
            condition.slug = { $in: ['phone', 'tablet', 'laptop', 'smartwatch', 'earbuds', 'desktop'] }
        }
        let gadgetsPipeLine = [
            {
                $match: condition,
            },
            {
                $skip: skip,
            },
            {
                $limit: limit,
            },
        ];

        const getGadgets = await getAggregation(gadgets, gadgetsPipeLine);

        if (getGadgets && getGadgets.status == 1) {
            data.message = "Gadgets retrived successfully";
            data.result = getGadgets.result;

            data.status = 1;
            res.send(data);
        } else {
            data.message = "No gadgets found";
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        console.log("bug found in gadget list", bug);

        data.message = "something went wrong";
        data.error = bug;

        res.send(data);
    }
};

const brandList = async (req, res) => {
    let data = {
        status: 0,
    };

    try {
        const { brandId, search, skip, limit, deviceType = '', version = '' } = req.body;

        let condition = {};

        // console.log(brandId.map(id => new mongoose.Types.ObjectId(id._id)))


        // if (search && search != '') {

        //     condition['$and'].push({

        //         gadgetId: new mongoose.Types.ObjectId(gadgetId)
        //     })
        // }
        let matchingVersion = '1.0.7'
        let previousMatchVersion = '1.0.6'

        // let matchingVersion = '1.0.6.5'
        // let previousMatchVersion = '1.0.5.5'



        if (brandId.length == 0 && !search) {
            delete condition["$and"];
        }

        if (deviceType == 'ios' && matchingVersion == version) {
            condition.brandName = 'Apple'



        } else {
            condition["$and"] = [];

            if (brandId && brandId.length > 0) {
                condition["$and"].push({
                    _id: { $in: brandId.map((id) => new mongoose.Types.ObjectId(id)) },
                });
            } else {
                delete condition["$and"]
            }

            if (search && search != "") {
                condition["$and"].push({
                    brandName: { $regex: search, $options: "i" },
                });
            }
        }

        let brandPipeline = [
            {
                $match: condition,
            },
            {
                $skip: skip,
            },
            {
                $limit: limit,
            },
        ];

        const brandlist = await getAggregation(brands, brandPipeline);

        if (brandlist && brandlist.status == 1) {
            data.message = "Data retrived successfully";
            data.status = 1;
            data.result = brandlist.result;

            res.send(data);
        } else {
            data.message = "No brands found";
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        console.log("bug found in brand list api", bug);
        data.message = "something went wrong";
        data.result = [];

        res.send(data);
    }
};

const seriesList = async (req, res) => {
    let data = {
        status: 0,
    };

    try {
        const { gadgetId, brandId, gadgetSlug, brandSlug, skip = 0, limit = 10, search, seriesName = '' } = req.body;





        // let condition = {
        //     // $or: [
        //     //     { 'brandData._id': new mongoose.Types.ObjectId(brandId), 'gadgetData._id': new mongoose.Types.ObjectId(gadgetId) }
        //     //     , { 'brandData.brandSlug': brandSlug, 'gadgetData.slug': gadgetSlug }]

        // }

        let condition = {

            "brandData.slug": brandSlug
        };

        if (gadgetSlug && gadgetSlug != '') {
            condition['gadgetData.slug'] = gadgetSlug
        }
        condition['$and'] = []

        if (search && search != '') {

            condition['$and'].push(
                { modelName: { $regex: search, $options: 'i' } })
            // { modelName: { $regex: search, $options: 'i' } },
            // { 'seriesData.seriesName': { $regex: search, $options: 'i' } }

            // condition['modelName'] = { $regex: search, $options: 'i' }
        }

        if (seriesName && seriesName != '') {

            // const cleaned = seriesName.replace(/Series/gi, '').replace(/\s+/g, '');

            // console.log("searchSearies   --", cleaned)
            condition['$and'].push(
                { 'seriesData.seriesName': seriesName },
                // { modelName: { $regex: search, $options: 'i' } },
                // { 'seriesData.seriesName': { $regex: search, $options: 'i' } }
            )
        }


        if (condition['$and'].length == 0) {
            delete condition['$and']
        }


        let seriesAndModelPipeLine = [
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
                $sort: { modelName: 1 },
            },
            // {
            //     $project:{

            //     }
            // }
        ];


        // console.log("search", condition)

        let seriesCond = {

            "brandData.slug": brandSlug,
        }


        if (gadgetSlug && gadgetSlug != '') {
            seriesCond["gadgetData.slug"] = gadgetSlug
        }

        let seriesPipeLine = [
            {
                $match: seriesCond,
            },

            {
                $skip: skip,
            },
            {
                $limit: limit,
            },
            {
                $sort: { seriesName: 1 },
            },
        ]

        const getSeriesDAta = await getAggregation(series, seriesPipeLine)

        const seriesAndModel = await getAggregation(model, seriesAndModelPipeLine);

        if (seriesAndModel && seriesAndModel.status == 1) {
            data.status = 1;
            data.message = "series and model retrived successfully";
            data.result = seriesAndModel.result;
            data.series = getSeriesDAta.result

            res.send(data);
        } else {
            data.message = "series and model not found";
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.result = [];

        res.send(data);
        console.log("bug found in series and model api", bug);
    }
};

const userUpdate = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const {
            phone,
            altPhone,
            email,
            firstName,
            lastName,
            userId,
            pincode,
            state,
            pinCodeName,
            image,
        } = req.body;

        console.log("image", userId, pincode, state, pinCodeName, image);

        // console.log("image", image)
        let checkUserPhoneNumber = await getOneDocument(users, {
            _id: { $ne: new mongoose.Types.ObjectId(userId) },
            $and: [
                { "phone.number": phone.number },
                { "altPhone.altnumber": phone.number },
            ],
        });




        if (checkUserPhoneNumber && checkUserPhoneNumber.status == 1) {
            data.message = "Phone number already exists";
            res.send(data);
            return;
        }

        let checkUserAltphone = await getOneDocument(users, {
            _id: { $ne: new mongoose.Types.ObjectId(userId) },
            $and: [
                { "phone.number": altPhone.altnumber },
                { "altPhone.altnumber": altPhone.altnumber },
            ],
        });

        console.log("checkUserAltphone", phone.number, altPhone.altnumber)
        if (checkUserAltphone && checkUserAltphone.status == 1) {
            data.message = "Alternative phone number already exists";
            res.send(data);
            return;
        }


        let checkUserEmail = await getOneDocument(users, {
            _id: { $ne: new mongoose.Types.ObjectId(userId) },
            email: email,
        });
        if (checkUserEmail && checkUserEmail.status == 1) {
            data.message = "Email already exists";
            res.send(data);
            return;
        }

        let updateData = {
            phone,
            altPhone,
            email,
            firstName,
            lastName,
            pincode,
            state,
            pinCodeName,
            image,
        };
        console.log("updateData", updateData);

        let updateUser = await updateOneDocument(
            users,
            { _id: new mongoose.Types.ObjectId(userId) },
            updateData
        );

        if (updateUser && updateUser.status == 1) {
            data.status = 1;
            data.message = "User profile updated successfully";

            res.send(data);
        } else {
            data.status = 0;
            data.message = "something went wrong";

            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "something went wrong";
        data.error = bug;

        res.send(data);
        console.log("bug found in userUpdate api", bug);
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
        altMobNumber = {}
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
        altMobNumber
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

const questionsList = async (req, res) => {
    let data = { status: 0 };
    try {
        const { gadgetId } = req.body;

        let questionPipeLine = [
            {
                $match: {
                    "questionCategoryData.gadgetId": new mongoose.Types.ObjectId(
                        gadgetId
                    ),
                },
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
                    document: 1,
                },
            },
        ];

        let questionsData = await getAggregation(questions, questionPipeLine);

        if (questionsData && questionsData.status == 1) {
            data.message = "Questions list";
            data.result = questionsData.result;
            data.status = 1;

            res.send(data);
        } else {
            data.message = "No questions found";
            data.result = [];

            res.send(data);
        }

        // if (questions && questions.status == 1) {

        // } else {

        // }
    } catch (bug) {
        data.message = "something went wrong";
        data.error = bug;
        console.log("bug found in question list api", bug);
    }
};

const answeredList = async (req, res) => {
    let data = {
        status: 0,
    };
    const { userId, tempUserKey, gadgetSlug, variantSlug, answeredId } = req.body;
    try {


        const getVariantData = await getOneDocument(variant, { variantSlug: variantSlug })


        let condition = {}
        if (answeredId) {
            condition._id = answeredId
        } else {
            condition = {
                $or: [
                    { userId: userId },
                    { tempUserKey: userId },
                ],

                gadgetSlug: gadgetSlug,
                variantSlug: variantSlug,
                status: 1

            }
        }
        // thresholdCategory: ,
        // thresholdSubCategory: getVariantData.result.thresholdSubCategory,

        // if (getVariantData.result.thresholdCategory) {
        //     condition['thresholdCategory'] = getVariantData.result.thresholdCategory
        // }
        // if (getVariantData.result.thresholdSubCategory) {
        //     condition['thresholdSubCategory'] = getVariantData.result.thresholdSubCategory
        // }

        let hasWarranty = getVariantData.result.modelData.hasWarranty





        let checkAnsweredquestions = await getOneDocument(answers, condition);

        console.log("has checkAnsweredquestions", checkAnsweredquestions.status)

        if (checkAnsweredquestions && checkAnsweredquestions.status == 1) {
            data.status = 1;
            data.message = "Already answers need to evaluate";
            data.result = checkAnsweredquestions.result;

            res.send(data);

            return;
        } else {

            let matchCondition = { "questionCategoryData.gadgetSlug": gadgetSlug }

            if (getVariantData.result.modelData.thresholdCategory) {
                matchCondition['thresholdCategory'] = getVariantData.result.modelData.thresholdCategory
            }
            if (getVariantData.result.modelData.thresholdSubCategory) {
                matchCondition['thresholdSubCategory'] = getVariantData.result.modelData.thresholdSubCategory
            }





            if (hasWarranty == false) {
                matchCondition['title'] = { $not: { $regex: 'Warranty', $options: 'i' } }
            }
            // }
            console.log("has matchCondition", matchCondition)

            let questionPipeLine = [
                {
                    $match: matchCondition,
                },
                {
                    $sort: { questionOrder: 1 }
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
                                title: '$title',
                                subTitle: '$subTitle',
                                questionOrder: '$questionOrder',
                                selectionType: '$selectionType',
                                displayType: '$displayType',
                                parentQuestionSlugs: '$parentQuestionSlugs',
                                isAllQuestionAnwered: '$isAllQuestionAnwered',
                                parentOption: '$parentOption',
                                hasParentDependency: '$hasParentDependency',
                                slug: '$slug',
                                options: '$options',
                            }


                        }
                    }
                },
                {
                    $project: {
                        questionCategoryId: '$questionCategoryData._id',
                        questionCategoryTitle: 1,
                        questionCategoryOrder: 1,
                        isAllQuestionAnwered: 1,
                        document: 1

                    }
                },

                {
                    $sort: {
                        questionCategoryOrder: 1 // Sort ascending, use -1 for descending
                    }
                }
                // {
                //     $project: {
                //         questionCategoryId: '$questionCategoryData._id',
                //         questionCatTitle

                //     }
                // }
            ];
            // let questionPipeLine = [
            //     {
            //         $match: matchCondition,
            //     },
            //     {
            //         $group: {
            //             _id: "$questionCategoryData._id",
            //             questionCategoryTitle: { $first: "$questionCategoryData.title" },
            //             questionCategoryOrder: {
            //                 $first: "$questionCategoryData.questionCatOrder",
            //             },
            //             document: {
            //                 $push: {
            //                     _id: "$_id",
            //                     title: '$title',
            //                     subTitle: '$subTitle',
            //                     questionOrder: '$questionOrder',
            //                     selectionType: '$selectionType',
            //                     displayType: '$displayType',
            //                     parentQuestionSlugs: '$parentQuestionSlugs',
            //                     parentOption: '$parentOption',
            //                     hasParentDependency: '$hasParentDependency',
            //                     slug: '$slug',
            //                     options: '$options',
            //                 }
            //             }
            //         }
            //     },
            //     // Exclude "Warranty" category if hasWarranty is false
            //     ...(hasWarranty
            //         ? []
            //         : [{
            //             $match: {
            //                 questionCategoryTitle: { $ne: "Warranty" }
            //             }
            //         }]
            //     ),
            //     {
            //         $project: {
            //             questionCategoryId: '$_id',
            //             questionCategoryTitle: 1,
            //             questionCategoryOrder: 1,
            //             document: 1
            //         }
            //     },
            //     {
            //         $sort: {
            //             questionCategoryOrder: 1
            //         }
            //     }
            // ];


            if (hasWarranty == false) {
                questionPipeLine.push({
                    $match: { questionCategoryTitle: { $ne: 'Warranty' } }
                })
            }
            let questionList = await getAggregation(questions, questionPipeLine);




            // console.log("questionList", questionList.result)

            if (questionList && questionList.status == 1) {
                let addAns = {

                    tempUserKey,
                    gadgetSlug,
                    variantSlug,
                    answered: questionList.result,
                };


                if (userId && userId != '') {
                    addAns.userId = userId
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

const addCart = async (req, res) => {
    const { userId, modelId, gadgetId, selectedVariantId } = req.body;
    let addCartData = {};

    addCartData.userId = new mongoose.Types.ObjectId(userId);
    let data = {
        status: 0,
    };

    try {
        let checkCart = await getOneDocument(cart, {
            userId: new mongoose.Types.ObjectId(userId),
            "variant._id": new mongoose.Types.ObjectId(selectedVariantId),
            // gadgetId: new mongoose.Types.ObjectId(gadgetId),
            "variant.modelData._id": new mongoose.Types.ObjectId(modelId),
        });

        // console.log(checkCart, selectedVariantId, modelId);

        if (checkCart && checkCart.status != 1) {
            const getModel = await getOneDocument(model, {
                _id: new mongoose.Types.ObjectId(modelId),
            });
            const getVariant = await getOneDocument(variant, {
                _id: new mongoose.Types.ObjectId(selectedVariantId),
            });

            addCartData.model = getModel.result;
            addCartData.variant = getVariant.result;

            // console.log(addCartData)

            let addCartDataDoc = await insertDocument(cart, addCartData);

            if (addCartDataDoc && addCartDataDoc.status == 1) {
                data.message = "Cart Added successfully";
                data.status = 1;
                data.result = addCartDataDoc.result;

                res.send(data);
            } else {
                data.message = "cart not found";
                data.status = 0;

                res.send(data);
            }
        } else {

            await updateOneDocument(cart, { _id: checkCart.result._id }, { status: 1 })
            data.message = "cart  found";
            data.status = 0;

            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.status = 0;
        data.error = bug;
        res.send(data);
        console.log("bug found in add cart api", bug);
    }
};

const cartList = async (req, res) => {
    const { userId } = req.body;
    let data = { status: 0 };
    try {
        let condition = {
            userId: new mongoose.Types.ObjectId(userId),
            status: 1
        };

        let cartPipeLine = [
            {
                $match: condition,
            },
            {
                $sort: { createdAt: -1 },
            },
        ];

        const getCartList = await getAggregation(cart, cartPipeLine);

        if (getCartList && getCartList.status == 1) {
            data.status = 1;
            data.message = "Cart retrived successfully";
            data.result = getCartList.result;

            res.send(data);
        } else {
            data.status = 0;
            data.message = "No Data found";
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "something went wrong";
        data.error = bug;

        res.send(data);
        console.log("bug found in cart list apis", bug);
    }
};
const deleteCart = async (req, res) => {


    let data = {
        status: 0,
    };
    try {
        const { cartId, userId } = req.body;


        let deleteCondition = {}


        if (cartId) {
            deleteCondition._id = new mongoose.Types.ObjectId(cartId)
        }
        if (userId) {
            deleteCondition.userId = new mongoose.Types.ObjectId(userId)
        }


        let deleteCart = await deleteDocument(cart, deleteCondition);

        if (deleteCart && deleteCart.status == 1) {
            data.status = 1;
            data.message = "Cart deleted Successfully";
            res.send(data);
        } else {
            data.status = 0;
            data.message = "something went wrong";
            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "something went wrong";
        data.error = bug;
        console.log("bug not found in delete cart api", bug);
        res.send(data);
    }
};

const variantList = async (req, res) => {
    let data = { status: 0 };

    const { modelSlug } = req.body;
    try {
        let variantPipeLine = [
            {
                $match: { "modelData.modelSlug": modelSlug },
            },
            {
                $project: {
                    _id: 1,
                    modelId: "$modelData._id",
                    modelName: "$modelData.modelName",
                    modelSlug: "$modelData.modelSlug",
                    modelImage: "$modelData.modelImage",
                    gadgetId: "$modelData.gadgetData._id",
                    gadgetName: "$modelData.gadgetData.gadgetName",
                    gadgetSlug: "$modelData.gadgetData.slug",
                    brandId: "$modelData.brandData._id",
                    brandName: "$modelData.brandData.brandName",
                    brandSlug: "$modelData.brandData.slug",
                    seriesId: "$modelData.seriesData._id",
                    seriesName: "$modelData.seriesData.seriesName",
                    seriesSlug: "$modelData.seriesData.seriesSlug",
                    maxValue: 1,
                    minValue: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    seriesModelName: 1,
                    variantSlug: 1,
                    name: 1,
                    // updatedAt: 1,
                },
            },
        ];

        const variantDoc = await getAggregation(variant, variantPipeLine);

        if (variantDoc && variantDoc.status == 1) {
            data.status = 1;
            data.message = "varinat list retrived successfully";
            data.result = variantDoc.result;

            res.send(data);
        } else {
            data.status = 0;
            data.message = "varinat not fount";
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "something went wrong";
        data.error = bug;
        console.log("bug found in variant list api", bug);

        res.send(data);
    }
};

const pincodeList = async (req, res) => {
    let { stateId } = req.body;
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

const getProfile = async (req, res) => {
    const { raiderId } = req.body;
    let data = {
        status: 0,
    };
    try {
        const getProfileDoc = await getOneDocument(rider, {
            _id: new mongoose.Types.ObjectId(raiderId),
        });

        if (getProfileDoc && getProfileDoc.status == 1) {
            data.status = 1;
            data.message = "Raider data retrived successfully";
            data.result = getProfileDoc.result;
            res.send(data);
        } else {
            data.message = "raider not found";

            // data.result = []

            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.error = bug;
        console.log("bug found in get profile", bug);

        res.send(data);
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
        console.log("totalValueToReduce 1 mobile", totalValueToReduce)
        let getVarinatData;
        let updateAnswersObj = {
            totalValueToReduce,
            completedQuestionCategories,
            gadgetSlug,
            variantSlug,
        };

        const getAnswersDoc = await getOneDocument(answers, {
            _id: new mongoose.Types.ObjectId(answerId)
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


            // console.log("having data")

            // console.log(getVarinatData.result.modelData)
            // console.log(getVarinatData.result.modelData.thresholdSubCategory)
            // console.log(getVarinatData.result.modelData.hasWarranty)

            // console.log("having data")

            if (getVarinatData.result.modelData.hasWarranty == false || !getVarinatData.result.modelData.hasWarranty) {


                if (getVarinatData.result.modelData.gadgetData.slug == 'phone' || getVarinatData.result.modelData.gadgetData.slug == 'tablet') {

                    console.log(getVarinatData.result.modelData.thresholdCategory)
                    console.log(getVarinatData.result.modelData.thresholdSubCategory)
                    if (
                        (getVarinatData.result.modelData.thresholdCategory == 'ios' && getVarinatData.result.modelData.thresholdSubCategory == 'AMOLED') ||
                        (getVarinatData.result.modelData.thresholdCategory == 'android' && getVarinatData.result.modelData.thresholdSubCategory == 'AMOLED') ||
                        (getVarinatData.result.modelData.thresholdCategory == 'android' && getVarinatData.result.modelData.thresholdSubCategory == 'LED')

                    ) {


                        let getMaxWarrantyPercentage = await getOneDocument(questions, { thresholdCategory: getVarinatData.result.modelData.thresholdCategory, thresholdSubCategory: getVarinatData.result.modelData.thresholdSubCategory, 'questionCategoryData.gadgetSlug': getVarinatData.result.modelData.gadgetData.slug, "questionCategoryData.title": "Warranty" })




                        let maxValue = Math.max(...getMaxWarrantyPercentage.result.options.map(x => x.score))
                        // console.log("totalValueToReduce", totalValueToReduce)
                        totalValueToReduce = totalValueToReduce + maxValue
                    }

                } else {

                    let getMaxWarrantyPercentage = await getOneDocument(questions, { thresholdCategory: getVarinatData.result.modelData.thresholdCategory, thresholdSubCategory: getVarinatData.result.modelData.thresholdSubCategory, 'questionCategoryData.gadgetSlug': getVarinatData.result.modelData.gadgetData.slug, "questionCategoryData.title": "Warranty" })

                    let maxValue = Math.max(...getMaxWarrantyPercentage.result.options.map(x => x.score))
                    // console.log("totalValueToReduce", totalValueToReduce)
                    totalValueToReduce = totalValueToReduce + maxValue
                    // console.log("it came here", totalValueToReduce)
                }



            }
            // console.log("totalValueToReduce", totalValueToReduce)




            if (totalValueToReduce >= 100) {
                data.evaluatedValue = getVarinatData.result.minValue || 0;
                data.variantData = getVarinatData.result;
                req.body.evaluatedValue = getVarinatData.result.minValue || 0;
            } else {
                const evaluatedValue = Math.round((getVarinatData.result.maxValue - parseInt(
                    getVarinatData.result.maxValue * (totalValueToReduce / 100)
                )) / 10
                ) * 10
                // getVarinatData.result.maxValue -
                //     parseInt(
                //         getVarinatData.result.maxValue * (totalValueToReduce / 100)
                //     ).toFixed(2);
                // const checkingValue = getVarinatData.result.maxValue -
                //     parseInt(
                //         getVarinatData.result.maxValue * (totalValueToReduce / 100)
                //     ).toFixed(2);

                // console.log("checkingValue", checkingValue)
                data.evaluatedValue = evaluatedValue

                req.body.evaluatedValue = evaluatedValue
                data.variantData = getVarinatData.result;
                req.body.evaluatedValue = evaluatedValue || 0;
            }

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

            updateAnswersObj.isAllQuestionAnwered = isAllQuestionAnwered

            eventEmitter.emit('updateReQuoteOrder', req.body)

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

            res.send(data);
        } else {
            data.status = 0;
            data.message = "something went wrong";

            res.send(data);
        }
    } catch (bug) {
        data.status = 0;
        data.message = "something went wrong";
        data.error = bug;
        res.send(data);
        console.log("bug found in update answers", bug);
    }
};

const evaluationSummary = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { answerId } = req.body;

        let summary = [];

        // const summaryPipeLine = [

        const getAnsDoc = await getOneDocument(answers, {
            _id: new mongoose.Types.ObjectId(answerId),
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
                    summaryValueObj.summary.push(
                        getAnsDoc.result.answered[i].document[j].selectedOptions[k].name +
                        "," +
                        getAnsDoc.result.answered[i].document[j].title
                    );
                    // console.log()
                }
            }
            // console.log(summaryValueObj)
            evaluationSummary.push(summaryValueObj);
        }

        if (evaluationSummary && evaluationSummary.length > 0) {
            data.message = "summary retrived successfully";
            data.status = 1;
            data.summary = evaluationSummary;

            res.send(data);
            return;
        } else {
            data.message = "summary not found";
            data.status = 0;
            data.summary = [];

            res.send(data);
            return;
        }

        // res.send(getAnsDoc)

        // const getSumamryDoc = await getAggregation(answers, summaryPipeLine)
    } catch (bug) {
        console.log("bug found in evaluation summary api", bug);
    }
};
const bookOrder = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { userId, seriesId, variant, pickUpAddress, pickUpDate, pickUpSlot, answeredId, evaluatedValue, isCouponApplied = false, couponName = '', couponCode, couponAmount } =
            req.body;

        const orderNumberDoc = await getOneDocument(settings, { alias: "general" });
        const orderNumber = orderNumberDoc.result.settings.orderNumber + 1;
        const orderId = "CP" + "0" + orderNumber;


        const getAnsDoc = await getOneDocument(answers, {
            _id: new mongoose.Types.ObjectId(answeredId),
        });

        if (isCouponApplied) {
            const getCoupon = await getOneDocument(coupon, { code: { $regex: couponCode, $options: 'i' }, status: 1 })


            if (getCoupon && getCoupon.status == 0) {

                data.status = 0
                data.message = 'coupon expired'

                res.send(data)
                return

            }
        }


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
                        answer: getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    }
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
                status: 1,   //  it should be same as the status of order
                Date: moment(new Date()).format('DD/MM/YYYY'),
                time: moment(new Date()).format('hh:mm A'),
                orderAmount: evaluatedValue,
                slot: pickUpSlot

            }
        ]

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
            orderedthrough: 'mobile'
        };

        const checkValidPincode = await getOneDocument(pincodes, { code: pickUpAddress.pincode, status: 1 })

        if (checkValidPincode && checkValidPincode.status == 0) {

            data.message = "Service not available for " + pickUpAddress.pincode

            res.send(data)
            return
        }


        const addOrder = await insertDocument(orders, orderDataObj);

        if (addOrder && addOrder.status == 1) {
            eventEmitter.emit("deleteCart", {
                orderData: addOrder.result,
                orderNumber: orderNumber,
                order_id: orderNumberDoc.result._id,
            });
            await updateOneDocument(answers, {
                _id: answeredId,
                // "model.modelSlug": data.orderData.variant.modelData.modelSlug,

            }, { status: 0 });
            const phoneNumber = pickUpAddress.mobNumber.number
            await smsgatewayHubOrderConfirmation(phoneNumber, orderId, pickUpDate, pickUpSlot)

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

const cancelOrder = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { orderId, cancelledReason, cancelledComments = '' } = req.body;

        let canObj = {
            status: 6,
            cancelledReason: cancelledReason,
            cancelledComments: cancelledComments,
            canceledMessage: "Order cancelled from user"
        }



        const cancelorder = await updateOneDocument(
            orders,
            { _id: new mongoose.Types.ObjectId(orderId) },
            canObj
        );
        const getOrderDetails = await getOneDocument(orders, { _id: new mongoose.Types.ObjectId(orderId) })

        const phoneNumber = getOrderDetails.result.pickUpAddress.mobNumber.number
        if (cancelorder && cancelorder.status == 1) {
            await smsgatewayHubCancelRequest(phoneNumber)
            data.message = "Order cancelled successfully";
            data.status = 1;
            res.send(data);
        } else {
            data.message = "Order not cancelled";
            data.status = 0;
            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.status = 0;
        // data.error = error;
        res.send(data);
        console.log("bug found in cancel order api", bug);
    }
};



eventEmitter.on("deleteCart", async (data) => {
    // console.log("data from delete cart", data.orderData)

    await deleteDocument(cart, {
        userId: data.orderData.userId,
        "model.modelSlug": data.orderData.variant.modelData.modelSlug,
        "variant.variantSlug": data.orderData.variant.variantSlug,
    });

    await updateOneDocument(
        settings,
        { _id: data.order_id },
        { "settings.orderNumber": data.orderNumber }
    );
});

const bookingList = async (req, res) => {
    let data = { status: 0 };

    try {
        const { userId, isCompleted, isPending, iscancelled, skip, limit } = req.body;

        let condition = { userId: new mongoose.Types.ObjectId(userId) };

        if (isCompleted == true) {
            condition.status = { $in: [7] };
        }

        if (isPending == true) {
            condition.status = { $in: [1, 2] };
        }

        if (iscancelled == true) {
            condition.status = { $in: [6, 8] };
        }

        const bookingPipeLine = [
            {
                $match: condition,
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
                    riderId: 1,
                    variant: 1,
                    hasRiderAssigned: 1,
                    pickUpDate: 1,
                    pickUpSlot: 1,
                    evaluatedValue: 1,
                    answeredId: 1,
                    summary: 1,
                    history: 1,
                    riderName: "$riderData.riderName",
                    phoneNumber: "$riderData.phoneNumber",
                    riderProfileImg: "$riderData.riderProfileImg",
                    createdAt: 1,
                    updatedAt: 1,
                },
            },
            {
                $sort: {
                    updatedAt: -1,
                },
            },
            {
                $skip: skip || 0,
            },
            {
                $limit: limit || 10,
            },
        ];

        const getBookingList = await getAggregation(orders, bookingPipeLine);
        console.log(getBookingList, 'bookinglistt')

        if (getBookingList && getBookingList.status == 1) {
            data.message = "booking list retrived sucessfully";
            data.status = 1;
            data.result = getBookingList.result;

            res.send(data);
        } else {
            data.message = "booking list not retrived";
            data.status = 0;
            data.result = [];

            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.status = 0;
        data.error = bug;

        console.log("bug found in bookingList api", bug);
        res.send(data);
    }
};

const bookingView = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { bookingId } = req.body;



        const bookingViewPipeLine = [
            {
                $match: { _id: new mongoose.Types.ObjectId(bookingId) },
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
                    riderId: 1,
                    variant: 1,
                    hasRiderAssigned: 1,
                    pickUpDate: 1,
                    pickUpSlot: 1,
                    summary: 1,
                    evaluatedValue: 1,
                    answeredId: 1,
                    history: 1,
                    riderName: "$riderData.riderName",
                    phoneNumber: "$riderData.phoneNumber",
                    riderProfileImg: "$riderData.riderProfileImg",
                    createdAt: 1,
                    updatedAt: 1,
                    pickUpAddress: 1
                },
            },

        ];

        const bookingData = await getAggregation(orders, bookingViewPipeLine);

        if (bookingData && bookingData.status == 1) {
            data.message = "order data retrived successfully";
            data.status = 1;
            data.result = bookingData.result[0];
            res.send(data);
        } else {
            data.message = "order not found";
            data.status = 0;
            data.result = [];
            res.send(data);
        }
    } catch (bug) {
        data.message = "something went wrong";
        data.status = 0;
        data.error = bug;
        res.send(data);
        console.log("bug found in booking view", bug);
    }
};

const generateOrderInvoice = async (req, res) => {
    try {
        const { orderId, id } = req.query;

        // Assuming orderId is passed as a route parameter
        // console.log(req.query, 'PARAMSSSSSSSS');
        // console.log(orderId, 'orderIdorderId');



        // const orderViewPipeLine = [
        //     { $match: { orderId: orderId } },
        //     {
        //         $project: {
        //             _id: 1,
        //             orderId: 1,
        //             paidAmount: 1,
        //             evaluatedValue: 1,
        //             pickUpDate: 1,
        //             pickUpAddress: 1,
        //             "variant.seriesModelName": 1,
        //             "variant.name": 1,
        //             IMEI_Number: 1
        //         }
        //     }
        // ];

        // let bookingData = await getAggregation(orders, orderViewPipeLine);

        const bookingData = await getOneDocument(orders, { _id: new mongoose.Types.ObjectId(id) });





        // bookingData = bookingData[0];


        if (!bookingData) {
            return res.status(404).json({ error: 'Order not found' });
        }

        function formatDateToDDMMYYYY(dateStr) {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
        }


        // Map bookingData to generateInvoice input
        const invoiceData = {
            customerName: `${bookingData.result.pickUpAddress.firstName} ${bookingData.result.pickUpAddress.lastName}` || 'John Doe', // Use bookingData.result fields
            address: `${bookingData.result.pickUpAddress.addressArea} ${bookingData.result.pickUpAddress.locality} ${bookingData.result.pickUpAddress.city} ${bookingData.result.pickUpAddress.state} ${bookingData.result.pickUpAddress.pincode}` || '123 Main St, City, Country',
            orderId: bookingData.result.orderId || 'ORD123456',
            productPrice: bookingData.result.paidAmount ?? bookingData.result.evaluatedValue ?? '99.99',
            pickupDate: formatDateToDDMMYYYY(bookingData.result.pickUpDate) || '2025-05-20',
            product_name: bookingData.result.variant.seriesModelName || '',
            varient_name: bookingData.result.variant.name || '',
            // totalAmount: bookingData.result.paidAmount ? bookingData.result.paidAmount : bookingData.result.evaluatedValue ? bookingData.result.evaluatedValue : '99.99', // Ensure format matches expectation
            totalAmount: bookingData.result.paidAmount ??
                bookingData.result.evaluatedValue ??
                '99.99',

        };

        const slug = bookingData.result.variant.modelData.gadgetData.slug;

        if (slug === 'tablet' || slug === 'phone') {
            invoiceData.iemei = bookingData.result?.IMEI_Number?.first || '-';
            invoiceData.iemei2 = bookingData.result?.IMEI_Number?.second || '-';
        } else if (
            slug === 'laptop' ||
            slug === 'desktop' ||
            slug === 'gaming_console' ||
            slug === 'smartwatch' ||
            slug === 'earbuds' ||
            slug === 'tv' ||
            slug === 'camera'
        ) {
            invoiceData.serialNumber = bookingData.result?.IMEI_Number?.first || '-';
        }


        // Generate PDF buffer
        const pdfBuffer = await generateInvoice(invoiceData);

        // Set response headers for PDF download
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename=invoice_${invoiceData.orderId}.pdf`,
            'Content-Length': pdfBuffer.length
        });

        // Send the buffer as the response
        res.send(pdfBuffer);

    } catch (bug) {
        let data = {}
        data.message = "something went wrong";
        data.status = 0;
        data.error = bug;
        console.log("bug found in cancel order api", bug);
        return res.send(data);
    }
};


const dashboard = async (req, res) => {

    try {

        const { riderId } = req.body

        const [inProgress, completed, failed] = await Promise.all([

            Count(orders, { riderId: new mongoose.Types.ObjectId(riderId), status: { $eq: 2, $ne: 9 } }),
            Count(orders, { riderId: new mongoose.Types.ObjectId(riderId), status: { $in: 7, $ne: 9 } }),
            Count(orders, { riderId: new mongoose.Types.ObjectId(riderId), status: { $in: 8, $ne: 9 } })

        ])


        res.send({ inProgress, completed, failed })


    } catch (bug) {



        console.log("bug found in dashboard api count", bug)
    }

}



const pickUpList = async (req, res) => {
    let data = {
        status: 0
    }
    try {


        const { riderId, status, city, pickFromUpDate, pickToUpDate, gadget, brand, model, skip, limit } = req.body
        console.log(req.body);


        let condition = {}


        condition['$and'] = []


        condition['$and'].push({ riderId: new mongoose.Types.ObjectId(riderId) }, { status: { $eq: status, $ne: 9 } })

        if (city) {
            condition['$and'].push({ 'pickUpAddress.pincode': city })
        }

        if (gadget) {
            condition['$and'].push({ 'variant.modelData.gadgetData.slug': gadget })
        }

        if (brand) {
            condition['$and'].push({ 'variant.modelData.brandData.slug': brand })
        }

        if (model) {
            condition['$and'].push({ 'variant.modelData.modelSlug': model })
        }



        const pickUpListPipeLine = [


            {
                $match: condition
            },

            {
                $sort: { updatedAt: -1 }
            },
            {
                $skip: skip || 0
            },
            {
                $limit: limit || 10
            },
            {
                $project: {

                    _id: 1,
                    orderId: 1,
                    status: 1,
                    hasRiderAssigned: 1,
                    pickUpAddress: 1,
                    pickUpDate: 1,
                    pickUpSlot: 1,
                    evaluatedValue: 1,
                    answeredId: 1,
                    history: 1,
                    userId: 1,

                    variantId: '$variant._id',
                    variantName: '$variant.name',
                    variantSlug: '$variant.variantSlug',
                    seriesModelName: '$variant.seriesModelName',
                    modelId: '$variant.modelData._id',
                    modelName: '$variant.modelData.modelName',
                    modelSlug: '$variant.modelData.modelSlug',
                    modelImage: '$variant.modelData.modelImage',
                    gadgetId: '$variant.modelData.gadgetData._id',
                    gadgetName: '$variant.modelData.gadgetData.gadgetName',
                    gadgetSlug: '$variant.modelData.gadgetData.slug',
                    gadgetImage: '$variant.modelData.gadgetData.gadgetImage',
                    brandId: '$variant.modelData.brandData._id',
                    createdAt: 1,
                    updatedAt: 1,
                    paidAmount: 1,
                    customerDetails: 1,
                    deviceDetails: 1,
                    signature: 1,
                    IMEI_Number: 1


                }
            },

            {
                $sort: { updatedAt: -1 }
            }


        ]
        if (pickFromUpDate || pickToUpDate) {
            pickUpListPipeLine.push(
                {
                    $addFields: {
                        dateObj: {
                            $dateFromString: {
                                dateString: "$pickUpDate",
                                format: "%Y-%m-%d"
                            }
                        }
                    }
                }
            );

            const dateFilter = {};
            if (pickFromUpDate) {
                dateFilter.$gte = new Date(pickFromUpDate);
            }
            if (pickToUpDate) {
                dateFilter.$lte = new Date(pickToUpDate);
            }

            pickUpListPipeLine.push(
                {
                    $match: {
                        dateObj: dateFilter
                    }
                },
                {
                    $sort: { updatedAt: -1 }
                }
            );
        }


        if (pickFromUpDate || pickToUpDate) {
            pickUpListPipeLine.push(
                // {
                //     $addFields: {
                //         dateObj: {
                //             $dateFromString: {
                //                 dateString: "$pickUpDate",
                //                 format: "%Y-%m-%d"
                //             }
                //         }
                //     }
                // },
                // {
                //     $match: {
                //         dateObj: {
                //             $gte: new Date(pickFromUpDate),
                //             $lte: new Date(pickToUpDate)
                //         }
                //     }
                // },
                {
                    $project: {

                        _id: 1,
                        orderId: 1,
                        status: 1,
                        hasRiderAssigned: 1,
                        pickUpAddress: 1,
                        pickUpDate: 1,
                        pickUpSlot: 1,
                        evaluatedValue: 1,
                        answeredId: 1,
                        history: 1,
                        userId: 1,
                        variantId: 1,
                        variantName: 1,
                        variantSlug: 1,
                        seriesModelName: 1,
                        modelId: 1,
                        modelName: 1,
                        modelSlug: 1,
                        modelImage: 1,
                        gadgetId: 1,
                        gadgetName: 1,
                        gadgetSlug: 1,
                        gadgetImage: 1,
                        brandId: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        paidAmount: 1,
                        customerDetails: 1,
                        deviceDetails: 1,

                        signature: 1,
                        IMEI_Number: 1


                    }
                },
                {
                    $sort: { updatedAt: -1 }
                }
            )
            // condition['$and'].push({ pickUpDate: pickUpDate })
        }

        const getPickUpList = await getAggregation(orders, pickUpListPipeLine)


        if (getPickUpList && getPickUpList.status == 1) {
            data.status = 1
            data.message = "List found successfully"
            data.result = getPickUpList.result
            res.send(data)
        } else {
            data.status = 0
            data.message = "List not found "
            data.result = []
            res.send(data)
        }


    } catch (bug) {
        console.log("bug found in pickUpList api", bug)
        data.status = 0
        data.message = "something went wrong"
        data.error = bug
        res.send(data)

    }

}


const viewPickUp = async (req, res) => {

    let data = {
        status: 0
    }
    try {

        const { _id } = req.body


        const viewPickUpPipeLine = [
            {
                $match: { _id: new mongoose.Types.ObjectId(_id) }
            },
            {
                $lookup: {
                    from: 'users',
                    let: { userId: '$userId' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: ['$_id', '$$userId']
                                }
                            }
                        }
                    ],
                    as: 'userData'
                }
            },
            {
                $unwind: { path: '$userData' }
            },
            {
                $project: {
                    _id: 1,
                    orderId: 1,
                    status: 1,

                    pickUpAddress: 1,
                    pickUpDate: 1,
                    pickUpSlot: 1,
                    evaluatedValue: 1,
                    answeredId: 1,
                    history: 1,
                    userId: 1,

                    userData: {
                        userName: {
                            $concat: ['$userData.firstName', '$userData.lastName']
                        },
                        useImage: '$userData.image',
                        userAltPhone: '$userData.altPhone',
                        userphone: '$userData.phone',
                    },

                    deviceInfo: '$summary',
                    userId: 1,
                    userId: 1,
                    variantId: '$variant._id',
                    variantName: '$variant.name',
                    variantSlug: '$variant.variantSlug',
                    seriesModelName: '$variant.seriesModelName',
                    modelId: '$variant.modelData._id',
                    modelName: '$variant.modelData.modelName',
                    modelSlug: '$variant.modelData.modelSlug',
                    modelImage: '$variant.modelData.modelImage',
                    gadgetId: '$variant.modelData.gadgetData._id',
                    gadgetName: '$variant.modelData.gadgetData.gadgetName',
                    gadgetSlug: '$variant.modelData.gadgetData.slug',
                    gadgetImage: '$variant.modelData.gadgetData.gadgetImage',
                    brandId: '$variant.modelData.brandData._id',
                    createdAt: 1,
                    updatedAt: 1,
                    customerDetails: 1,
                    deviceDetails: 1,
                    paidAmount: 1,
                    signature: 1,
                    IMEI_Number: 1
                }
            }

        ]


        const viewPickUpDoc = await getAggregation(orders, viewPickUpPipeLine)

        if (viewPickUpDoc && viewPickUpDoc.status == 1) {

            data.message = "data retrived successfully"
            data.status = 1
            data.result = viewPickUpDoc.result[0]
            res.send(data)

        } else {
            data.message = "data not found"
            data.result = []
            res.send(data)
        }




    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug
        console.log("bug fouond in viewPickUp", bug)
        res.send(data)
    }



}


const completePickUp = async (req, res) => {
    let data = {}
    try {


        let { _id, signature, deviceDetails, customerDetails, IMEI_Number, paidAmount, sellingPrice, adjustment } = req.body


        // console.log(req.processedImages[10])


        if (req.processedImages && req.processedImages.length > 0) {
            customerDetails = {
                idProofFront: req.processedImages[0]?.webp,
                idProofBack: req.processedImages[1]?.webp,
                idProofFrontOptional: req.processedImages[2]?.webp,
                idProofBackOptional: req.processedImages[3]?.webp,

                bill: req.processedImages[4]?.webp,

            }

            deviceDetails = {
                top: req.processedImages[5]?.webp,
                bottom: req.processedImages[6]?.webp,
                right: req.processedImages[7]?.webp,
                left: req.processedImages[8]?.webp,
                front: req.processedImages[9]?.webp,
                back: req.processedImages[10]?.webp,
            }

        }
        const getOrderDetails = await getOneDocument(orders, { _id: _id })




        getOrderDetails.result.history.push(

            {
                message: "Adjustment",
                status: 7,   //  it should be same as the status of order
                Date: moment(new Date()).format('DD/MM/YYYY'),
                adjustment: adjustment ? adjustment : 0

            },
            {
                message: "Payment Paid",
                status: 7,   //  it should be same as the status of order
                Date: moment(new Date()).format('DD/MM/YYYY'),
                amountPaid: paidAmount ? paidAmount : sellingPrice

            },
        )
        // console.log("history", getOrderDetails.result.history)

        // console.log()
        let updateOrderObj = {

            status: 7,
            signature,
            deviceDetails,
            customerDetails,
            IMEI_Number: IMEI_Number ? IMEI_Number : null,
            paidAmount: paidAmount ? paidAmount : sellingPrice,
            adjustment,
            evaluatedValue: paidAmount ? paidAmount : sellingPrice,
            history: getOrderDetails.result.history

        }
        console.log(updateOrderObj, 'updateOrderObjupdateOrderObj')

        const updateOrder = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, updateOrderObj)




        if (updateOrder && updateOrder.status == 1) {
            let amount = paidAmount ? paidAmount : sellingPrice
            await smsgatewayHubPaymentStatus(getOrderDetails.result.pickUpAddress.mobNumber.number, getOrderDetails.result.orderId, amount)

            data.status = 1
            data.message = "Pick up completed successfully"
            res.send(data)
        } else {
            data.status = 0
            data.message = "Pick up not completed successfully"
            res.send(data)
        }

    } catch (bug) {
        console.log(" bug found in pickup complete order api", bug)
        data.status = 0
        data.message = "something went wrong"
        res.send(data)
    }

}


const FailOrder = async (req, res) => {
    let data = {}
    try {

        const { _id, riderName, failedReason, failedComments, customerExpectationAmount } = req.body

        const getOrderDetails = await getOneDocument(orders, { _id: _id })

        getOrderDetails.result.history.push({
            message: "Order Failed",
            status: 8,   //  it should be same as the status of order
            Date: moment(new Date()).format('DD/MM/YYYY'),
            riderName: riderName
        })

        let failorderObj = {
            status: 8,
            canceledMessage: "Order cancelled by rider",
            history: getOrderDetails.result.history,
            failedReason,
            failedComments,
            customerExpectationAmount
        }



        const updateFail = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, failorderObj)


        if (updateFail && updateFail.status == 1) {
            // let eventData =
            eventEmitter.emit('updateSummary', { answeredId: getOrderDetails.result.answeredId })
            data.status = 1
            data.message = "Order Failed Successfully"
            res.send(data)
        } else {
            data.status = 0
            data.message = "Order not failed "
            res.send(data)
        }


    } catch (bug) {
        data.status = 0
        data.message = "Something went wrong"
        data.error = bug
        res.send(data)
        console.log("bug found in fail order api", bug)
    }
}

const reSchedule = async (req, res) => {
    let data = {}
    try {

        const { _id, riderName, pickUpDate, pickUpSlot } = req.body


        let reScheduleObj = {
            pickUpDate,
            pickUpSlot,
            riderName: riderName,
            isRescheduled: true
        }

        const getOrderDetails = await getOneDocument(orders, { _id: _id })

        getOrderDetails.result.history.push({
            message: "ReScheduled",
            status: getOrderDetails.result.status,
            slot: pickUpSlot,   //  it should be same as the status of order
            Date: moment(new Date()).format('DD/MM/YYYY')
        })
        reScheduleObj.history = getOrderDetails.result.history
        const reScheduleOrder = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, reScheduleObj)


        if (reScheduleOrder && reScheduleOrder.status == 1) {

            data.status = 1
            data.message = "Reschedule completed successfully"
            res.send(data)

        } else {
            data.status = 0
            data.message = "Reschedule not completed"
            res.send(data)
        }

    } catch (bug) {
        data.status = 0
        data.message = "Something went wrong"
        data.error = bug
        res.send(data)
        console.log("bug found in reschedule api", bug)
    }

}


const reQuoteOrder = async (req, res) => {
    let data = {}
    try {

        const { _id, answeredId, paidAmount, adjustment } = req.body

        let reQuoteObj = {}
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
                        answer: getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    }
                    // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    summaryValueObj.summary.push(obj);



                    // console.log(obj)
                }
            }
            // console.log(summaryValueObj)
            evaluationSummary.push(summaryValueObj);
        }



        reQuoteObj.summary = evaluationSummary
        reQuoteObj.paidAmount = paidAmount
        reQuoteObj.adjustment = adjustment
        reQuoteObj.hasRequoted = true

        const requoteOrder = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, reQuoteObj)


        if (requoteOrder && requoteOrder.status == 1) {

            data.status = 1
            data.message = "Requoted Successfully"
            res.send(data)
        } else {
            data.status = 0
            data.message = "Requoted not successfully"
            res.send(data)
        }


    } catch (bug) {
        console.log("bug found in requote order", bug)
        data.status = 0
        data.message = "something went wrong"
        data.error = bug
        res.send(data)
    }
}

const returnOrder = async (req, res) => {
    let data = {}
    try {

        const { _id, returnReason, returnedByName, returnBy, returnedById } = req.body

        let returnObj = {
            status: 9,
            returnedData: {
                returnReason: returnReason,
                returnBy: returnBy ? returnBy : 'Rider', //either admin or rider
                returnedByName: returnedByName,//either admin or rider name
                returnedById: returnedById,//either admin or rider _id


            },

        }


        const getOrderHis = await getOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) })


        getOrderHis.result.history.push({
            message: 'Returned',
            status: 9,   //  it should be same as the status of order
            Date: moment(new Date()).format('MM/DD/YYYY').toString(),
            riderName: returnedByName,
        })

        returnObj.history = getOrderHis.result.history





        const updateReturnOrder = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, returnObj)


        if (updateReturnOrder && updateReturnOrder.status == 1) {

            data.status = 1
            data.message = "Order returned successfully"
            res.send(data)

        } else {
            data.status = 0
            data.message = "Order not returned"
            res.send(data)
        }

    } catch (bug) {

        data.status = 0
        data.message = "something went wrong"
        res.send(data)
        console.log("bug found in return order", bug)
    }

}
const retriveOrder = async (req, res) => {
    let data = {}
    try {


        const { _id, retriveReason, retriveByName, retriveBy, retriveById } = req.body


        let retriveOrderObj = {
            status: 2,
            retrivedData: {
                retriveReason: retriveReason,
                retriveBy: retriveBy ? retriveBy : 'Rider', //either admin or rider
                retriveByName: retriveByName,
                retriveById: retriveById

            }
        }
        const getOrderHis = await getOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) })


        getOrderHis.result.history.push({
            message: 'Retrived',
            status: 2,   //  it should be same as the status of order
            Date: moment(new Date()).format('MM/DD/YYYY'),
            riderName: retriveByName
        })
        retriveOrderObj.history = getOrderHis.result.history

        const updateRetriveOrder = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(_id) }, retriveOrderObj)



        if (updateRetriveOrder && updateRetriveOrder.status == 1) {


            data.status = 1
            data.message = "Order retrived sucessfully"
            res.send(data)


        } else {

            data.status = 0
            data.message = "Order not retrived"
            res.send(data)


        }

    } catch (bug) {
        console.log("bug found in retrive order", bug)
        data.status = 0
        data.message = "something went wrong"

        res.send(data)
    }

}

const applyCoupon = async (req, res) => {

    let data = {}
    try {


        const { code } = req.body


        const getCoupon = await getOneDocument(coupon, { code: { $regex: code, $options: 'i' }, status: 1 })


        if (getCoupon && getCoupon.status == 1) {

            data.status = 1
            data.message = 'valid coupon'
            data.result = getCoupon.result

            res.send(data)

        } else {

            data.status = 0
            data.message = 'Invalid coupon'
            // data.result = getCoupon.result

            res.send(data)

        }








    } catch (bug) {
        data.status = 0
        data.message = 'Invalid coupon'
        data.bug = bug

        res.send(data)
        console.log("bug found in apply coupon", bug)
    }

}


eventEmitter.on('updateReQuoteOrder', async (data) => {


    try {


        // console.log(req.body.eba)


        const getOrders = await getOneDocument(orders, { answeredId: data.answerId })
        getOrders.result.history.push(
            {
                message: "Order Requoted",
                status: getOrders.result.status,   //  it should be same as the status of order
                Date: moment(new Date()).format('DD/MM/YYYY'),
                requoteAmount: data.evaluatedValue


            },

        )
        let reQuoteObj = {}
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
                        answer: getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    }
                    // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    summaryValueObj.summary.push(obj);



                    // console.log(obj)
                }
            }
            // console.log(summaryValueObj)
            evaluationSummary.push(summaryValueObj);
        }

        console.log("data.evaluatedValue", data.evaluatedValue)

        reQuoteObj.summary = evaluationSummary
        reQuoteObj.evaluatedValue = data.evaluatedValue

        console.log("getOrders.result._id", getOrders.result._id)
        // reQuoteObj.adjustment = adjustment
        reQuoteObj.history = getOrders.result.history
        reQuoteObj.hasRequoted = true


        if (getOrders && getOrders.status == 1) {

            let updateOrderRequote = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(getOrders.result._id) }, reQuoteObj)
            // console.log(updateOrderRequote)
        }

    } catch (bug) {
        console.log("bug foun in event ", bug)
    }
    // console.log("orders", getOrders)

})
eventEmitter.on('updateSummary', async (data) => {


    try {


        // console.log(req.body.eba)


        const getOrders = await getOneDocument(orders, { answeredId: data.answeredId })

        let reQuoteObj = {}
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
                        answer: getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    }
                    // obj[`${getAnsDoc.result.answered[i].document[j].title}`] = getAnsDoc.result.answered[i].document[j].selectedOptions[k].name
                    summaryValueObj.summary.push(obj);



                    // console.log(obj)
                }
            }
            // console.log(summaryValueObj)
            evaluationSummary.push(summaryValueObj);
        }

        // console.log("data.evaluatedValue", data.evaluatedValue)

        reQuoteObj.summary = evaluationSummary
        // reQuoteObj.evaluatedValue = data.evaluatedValue

        // console.log("getOrders.result._id", getOrders.result._id)
        // reQuoteObj.adjustment = adjustment
        // reQuoteObj.hasRequoted = true


        if (getOrders && getOrders.status == 1) {

            let updateOrderRequote = await updateOneDocument(orders, { _id: new mongoose.Types.ObjectId(getOrders.result._id) }, reQuoteObj)
            // console.log(updateOrderRequote)
        }

    } catch (bug) {
        console.log("bug foun in event ", bug)
    }
    // console.log("orders", getOrders)

})

const faqList = async (req, res) => {
    let data = {}

    try {

        const faqPipeLine = [
            {
                $match: {
                    status: 1
                }
            },
            {
                $sort: { answer: 1 }
            }
        ]

        const faqList = await getAggregation(faq, faqPipeLine)


        if (faqList && faqList.status == 1) {

            data.status = 1
            data.message = 'faq retrived successfully'
            data.result = faqList.result

            res.send(data)

        } else {
            data.status = 0
            data.message = 'faq not retrived successfully'
            data.result = []

            res.send(data)
        }

    } catch (bug) {
        data.status = 0
        data.message = 'something went wrong'
        data.bug = bug
        console.log(bug)
        res.send(data)
    }

}

const deleteUser = async (req, res) => {
    let data = {}
    try {

        const { _id, usertype } = req.body

        // admins rider
        const deleteUser = await updateAnswers(usertype, { _id: new mongoose.Types.ObjectId(_id) }, { status: 0 })

        if (deleteUser && deleteUser.status == 1) {

            data.status = 1
            data.message = "Deleted Successfully"
            res.send(data)

        } else {
            data.status = 0
            data.message = "Account not deleted"
            res.send(data)

        }


    } catch (bug) {
        data.status = 0
        data.message = "something went wrong"
        res.send(data)
    }
}

const getPages = async (req, res) => {
    let data = {}
    try {

        const { slug } = req.body


        const pagedata = await getOneDocument(page, { slug: slug, status: 1 })

        if (pagedata && pagedata.status == 1) {
            data.status = 1
            data.message = "page retrived successfully"
            data.result = pagedata.result

            res.send(data)
        } else {
            data.status = 0
            data.message = "page not retrived "
            // data.result = pagedata.result

            res.send(data)
        }



    } catch (bug) {
        console.log("bug found in getpages", bug)
        data.status = 0
        data.message = "something went wrong"
        // data.result = pagedata.result

        res.send(data)
    }

}
module.exports = {
    deleteUser,
    cityList,
    gadgetList,
    brandList,
    seriesList,
    userUpdate,
    addUpdateAddress,
    addressList,
    editAdress,
    deleteAdress,
    questionsList,
    answeredList,
    editUser,
    addCart,
    cartList,
    variantList,
    deleteCart,
    faqList,
    pincodeList,
    getProfile,
    updateAnswers,
    evaluationSummary,
    bookOrder,
    cancelOrder,
    bookingList,
    bookingView,
    generateOrderInvoice,
    dashboard,
    pickUpList,
    viewPickUp,
    completePickUp,
    FailOrder,
    reSchedule,
    reQuoteOrder,
    returnOrder,
    retriveOrder,
    getPages,
    applyCoupon
};
