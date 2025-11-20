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
const { smsgatewayHubCancelRequest, smsgatewayHubOrderConfirmation } = require("../../Middleware/smsGatewayHub");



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


const bookOrder = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { userId, seriesId, variant, pickUpAddress, pickUpDate, pickUpSlot, answeredId, evaluatedValue, isCouponApplied, couponName, couponCode, couponAmount } =
            req.body;

        const orderNumberDoc = await getOneDocument(settings, { alias: "general" });
        const orderNumber = orderNumberDoc.result.settings.orderNumber + 1;
        const orderId = "CP" + "0" + orderNumber;
        if (isCouponApplied) {
            const getCoupon = await getOneDocument(coupon, { code: { $regex: couponCode, $options: 'i' }, status: 1 })


            if (getCoupon && getCoupon.status == 0) {

                data.status = 0
                data.message = 'coupon expired'

                res.send(data)
                return

            }
        }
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
            orderedthrough: 'website'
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
                _id: answeredId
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

        console.log(checkCart, selectedVariantId, modelId);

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
            data.message = "cart not found";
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

const cancelOrder = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { orderId, cancelledReason, cancelledComments } = req.body;

        // console.log(cancelledReason, cancelledComments)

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
        data.error = error;
        res.send(data);
        console.log("bug found in cancel order api", bug);
    }
};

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
            condition.status = { $in: [6] };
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
                    history: 1,
                    riderName: "$riderData.riderName",
                    phoneNumber: "$riderData.phoneNumber",
                    riderProfileImg: "$riderData.riderProfileImg",
                    createdAt: 1,
                    updatedAt: 1,
                    pickUpAddress: 1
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
        const { orderId } = req.query; // Assuming orderId is passed as a route parameter
        // console.log(req.query, 'PARAMSSSSSSSS');
        // console.log(orderId, 'orderIdorderId');


        const bookingData = await getOneDocument(orders, { orderId: orderId });
        console.log(bookingData, 'bookingData');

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
            productPrice: bookingData.result.evaluatedValue || '99.99', // Ensure format matches expectation
            pickupDate: formatDateToDDMMYYYY(bookingData.result.pickUpDate) || '2025-05-20',
            product_name: bookingData.result.variant.seriesModelName || '',
            varient_name: bookingData.result.variant.name || '',
            totalAmount: bookingData.result.paidAmount ? bookingData.result.paidAmount : bookingData.result.evaluatedValue ? bookingData.result.evaluatedValue : '99.99', // Ensure format matches expectation
            iemei: bookingData.result?.IMEI_Number.first ? bookingData.result?.IMEI_Number.first : '-', // Ensure format matches expectation
            iemei2: bookingData.result?.IMEI_Number.second ? bookingData.result?.IMEI_Number.second : '-', // Ensure format matches expectation
            adjustmentAmont: bookingData.result?.adjustment ? bookingData.result?.adjustment : 0, // Ensure format matches expectation

        };
        // console.log(invoiceData, 'invoiceDatainvoiceDatainvoiceDatainvoiceData');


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

module.exports = {
    applyCoupon,
    bookOrder,
    cartList,
    addCart,
    deleteCart,
    generateOrderInvoice,
    bookingView,
    bookingList,
    cancelOrder,
    reSchedule

}

