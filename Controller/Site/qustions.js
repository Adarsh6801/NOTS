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

// const answeredList = async (req, res) => {
//     let data = {
//         status: 0,
//     };
//     const { userId, tempUserKey, gadgetSlug, variantSlug, answeredId } = req.body;
//     try {

//         let condition = {}
//         if (answeredId) {
//             condition._id = answeredId
//         } else {
//             condition = {
//                 $or: [
//                     { userId: userId },
//                     { tempUserKey: userId },
//                 ],

//                 gadgetSlug: gadgetSlug,
//                 variantSlug: variantSlug,
//             }
//         }

//         let checkAnsweredquestions = await getOneDocument(answers, condition);

//         if (checkAnsweredquestions && checkAnsweredquestions.status == 1) {
//             data.status = 1;
//             data.message = "Already answers need to evaluate";
//             data.result = checkAnsweredquestions.result;

//             res.send(data);

//             return;
//         } else {
//             let questionPipeLine = [
//                 {
//                     $match: { "questionCategoryData.gadgetSlug": gadgetSlug },
//                 },
//                 {
//                     $group: {
//                         _id: "$questionCategoryData._id",
//                         questionCategoryTitle: { $first: "$questionCategoryData.title" },
//                         questionCategoryOrder: {
//                             $first: "$questionCategoryData.questionCatOrder",
//                         },

//                         document: {
//                             $push: {
//                                 _id: "$_id",
//                                 title: '$title',
//                                 subTitle: '$subTitle',
//                                 questionOrder: '$questionOrder',
//                                 selectionType: '$selectionType',
//                                 displayType: '$displayType',
//                                 parentQuestionSlugs: '$parentQuestionSlugs',
//                                 parentOption: '$parentOption',
//                                 hasParentDependency: '$hasParentDependency',
//                                 slug: '$slug',
//                                 options: '$options',
//                             }


//                         }
//                     }
//                 },
//                 {
//                     $project: {
//                         questionCategoryId: '$questionCategoryData._id',
//                         questionCategoryTitle: 1,
//                         questionCategoryOrder: 1,
//                         isAllQuestionAnwered: 1,
//                         document: 1

//                     }
//                 },
//                 {
//                     $sort: {
//                         questionCategoryOrder: 1 // Sort ascending, use -1 for descending
//                     }
//                 }
//                 // {
//                 //     $project: {
//                 //         questionCategoryId: '$questionCategoryData._id',
//                 //         questionCatTitle

//                 //     }
//                 // }
//             ];

//             let questionList = await getAggregation(questions, questionPipeLine);

//             if (questionList && questionList.status == 1) {
//                 let addAns = {

//                     tempUserKey,
//                     gadgetSlug,
//                     variantSlug,
//                     answered: questionList.result,
//                 };


//                 if (userId && userId != '') {
//                     addAns.userId = userId
//                 }

//                 let addAnswers = await insertDocument(answers, addAns);

//                 data.status = 1;
//                 data.message = "Answerable questions found";
//                 data.result = addAnswers.result;
//                 res.send(data);
//                 return;
//             } else {
//                 data.status = 0;
//                 data.message = "Questions not found";
//                 res.send(data);
//                 return;
//             }
//         }
//     } catch (bug) {
//         data.status = 0;
//         data.message = "something went wrong";
//         data.error = bug;
//         res.send(data);
//         console.log("bug found in answered list", bug);

//         return;
//     }
// };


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


// const evaluationSummary = async (req, res) => {
//     let data = {
//         status: 0,
//     };
//     try {
//         const { answerId } = req.body;

//         let summary = [];

//         // const summaryPipeLine = [

//         const getAnsDoc = await getOneDocument(answers, {
//             _id: new mongoose.Types.ObjectId(answerId),
//         });

//         console.log(getAnsDoc);

//         let evaluationSummary = [];

//         for (let i = 0; i < getAnsDoc.result.answered.length; i++) {
//             let summaryValueObj = {
//                 questionCategoryTitle:
//                     getAnsDoc.result.answered[i].questionCategoryTitle,
//                 summary: [],
//             };
//             for (let j = 0; j < getAnsDoc.result.answered[i].document.length; j++) {
//                 for (
//                     let k = 0;
//                     k < getAnsDoc.result.answered[i].document[j].selectedOptions?.length;
//                     k++
//                 ) {
//                     summaryValueObj.summary.push(
//                         getAnsDoc.result.answered[i].document[j].selectedOptions[k].name +
//                         "," +
//                         getAnsDoc.result.answered[i].document[j].title
//                     );
//                     // console.log()
//                 }
//             }
//             // console.log(summaryValueObj)
//             evaluationSummary.push(summaryValueObj);
//         }

//         if (evaluationSummary && evaluationSummary.length > 0) {
//             data.message = "summary retrived successfully";
//             data.status = 1;
//             data.summary = evaluationSummary;

//             res.send(data);
//             return;
//         } else {
//             data.message = "summary not found";
//             data.status = 0;
//             data.summary = [];

//             res.send(data);
//             return;
//         }

//         // res.send(getAnsDoc)

//         // const getSumamryDoc = await getAggregation(answers, summaryPipeLine)
//     } catch (bug) {
//         console.log("bug found in evaluation summary api", bug);
//     }
// }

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

// const updateAnswers = async (req, res) => {
//     let data = {
//         status: 0,
//     };
//     try {
//         const {
//             answerId,
//             answered,
//             completedQuestionCategories,
//             totalValueToReduce,
//             gadgetSlug,
//             variantSlug,
//             isAllQuestionAnwered,
//         } = req.body;
//         let getVarinatData;
//         let updateAnswersObj = {
//             totalValueToReduce,
//             completedQuestionCategories,
//             gadgetSlug,
//             variantSlug,
//         };

//         const getAnswersDoc = await getOneDocument(answers, {
//             _id: new mongoose.Types.ObjectId(answerId),
//         });

//         if (getAnswersDoc && getAnswersDoc.status == 1) {
//             for (let questionId in answered) {
//                 for (let answerId in answered[questionId]) {
//                     for (let i = 0; i < getAnswersDoc.result.answered.length; i++) {
//                         if (questionId == getAnswersDoc.result.answered[i]._id) {
//                             for (
//                                 let j = 0;
//                                 j < getAnswersDoc.result.answered[i].document.length;
//                                 j++
//                             ) {
//                                 if (
//                                     answerId == getAnswersDoc.result.answered[i].document[j]._id
//                                 ) {
//                                     getAnswersDoc.result.answered[i].document[j].selectedOptions =
//                                         [];

//                                     if (answered[questionId][answerId].length > 0) {
//                                         for (
//                                             let k = 0;
//                                             k < answered[questionId][answerId].length;
//                                             k++
//                                         ) {
//                                             for (
//                                                 let l = 0;
//                                                 l <
//                                                 getAnswersDoc.result.answered[i].document[j].options
//                                                     .length;
//                                                 l++
//                                             ) {
//                                                 let selectedOptions = getAnswersDoc.result.answered[
//                                                     i
//                                                 ].document[j].options.filter(
//                                                     (x) => x.key == answered[questionId][answerId][k]
//                                                 );

//                                                 //

//                                                 if (selectedOptions.length > 0) {
//                                                     if (
//                                                         getAnswersDoc.result.answered[i].document[j]
//                                                             .selectedOptions.length > 0
//                                                     ) {
//                                                         // Check if the key already exists
//                                                         const alreadyExists = getAnswersDoc.result.answered[
//                                                             i
//                                                         ].document[j].selectedOptions.some(
//                                                             (option) => option.key === selectedOptions[0].key
//                                                         );

//                                                         if (!alreadyExists) {
//                                                             getAnswersDoc.result.answered[i].document[
//                                                                 j
//                                                             ].selectedOptions.push(selectedOptions[0]);
//                                                         }
//                                                     } else {
//                                                         getAnswersDoc.result.answered[i].document[
//                                                             j
//                                                         ].selectedOptions.push(selectedOptions[0]);
//                                                     }
//                                                 }
//                                             }
//                                         }
//                                     }
//                                 }
//                             }
//                         }
//                     }
//                 }
//             }

//             // console.log(getAnswersDoc.result)
//             // res.send(getAnswersDoc.result)
//         } else {
//             data.message = "Anweres were not found";

//             res.send(data);
//         }
//         if (isAllQuestionAnwered) {

//             getVarinatData = await getOneDocument(variant, {
//                 variantSlug: variantSlug,
//             });

//             // console.log(getVarinatData.result.maxValue, evaluatedValue)
//             if (totalValueToReduce >= 100) {
//                 data.evaluatedValue = getVarinatData.result.minValue || 0;
//                 data.variantData = getVarinatData.result;
//                 req.body.evaluatedValue = getVarinatData.result.minValue || 0;
//             } else {
//                 const evaluatedValue =
//                     getVarinatData.result.maxValue -
//                     parseInt(
//                         getVarinatData.result.maxValue * (totalValueToReduce / 100)
//                     ).toFixed(2);
//                 data.evaluatedValue = evaluatedValue;

//                 req.body.evaluatedValue = evaluatedValue
//                 data.variantData = getVarinatData.result;
//             }

//             // if (getVarinatData && getVarinatData.status == 1) {
//             //     data.message = "Evaluated Value found"
//             //     data.evaluatedValue = evaluatedValue
//             //     data.status = 1
//             //     res.send(data)
//             //     return
//             // } else {
//             //     data.message = "Variant not found"
//             //     res.send(data)
//             //     return
//             // }

//             updateAnswersObj.isAllQuestionAnwered = isAllQuestionAnwered

//             eventEmitter.emit('updateReQuoteOrder', req.body)

//         }

//         updateAnswersObj.answered = getAnswersDoc.result.answered;

//         // res.send(getAnswersDoc.result.answered)
//         // res.send(updateAnswersObj)
//         // res.send(getVarinatData)
//         // }()
//         const updateAsweres = await updateOneDocument(
//             answers,
//             { _id: answerId },
//             updateAnswersObj
//         );

//         if (updateAsweres && updateAsweres.status == 1) {
//             data.status = 1;
//             data.message = "Answers updated successfully";

//             res.send(data);
//         } else {
//             data.status = 0;
//             data.message = "something went wrong";

//             res.send(data);
//         }
//     } catch (bug) {
//         data.status = 0;
//         data.message = "something went wrong";
//         data.error = bug;
//         res.send(data);
//         console.log("bug found in update answers", bug);
//     }
// };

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
        // console.log("totalValueToReduce 1", totalValueToReduce)
        let getVarinatData;
        let updateAnswersObj = {
            totalValueToReduce,
            completedQuestionCategories,
            gadgetSlug,
            variantSlug,
        };

        const getAnswersDoc = await getOneDocument(answers, {
            _id: new mongoose.Types.ObjectId(answerId), status: 1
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



            // console.log("totalValueToReduce--------------------", getVarinatData.result.modelData.hasWarranty)
            if (getVarinatData.result.modelData.hasWarranty == false || !getVarinatData.result.modelData.hasWarranty) {
                // console.log('checcc1212');


                if (getVarinatData.result.modelData.gadgetData.slug == 'phone' || getVarinatData.result.modelData.gadgetData.slug == 'tablet') {

                    console.log(getVarinatData.result.modelData.thresholdCategory)
                    console.log(getVarinatData.result.modelData.thresholdSubCategory)
                    if (
                        (getVarinatData.result.modelData.thresholdCategory == 'ios' && getVarinatData.result.modelData.thresholdSubCategory == 'AMOLED') ||
                        (getVarinatData.result.modelData.thresholdCategory == 'android' && getVarinatData.result.modelData.thresholdSubCategory == 'AMOLED') ||
                        (getVarinatData.result.modelData.thresholdCategory == 'android' && getVarinatData.result.modelData.thresholdSubCategory == 'LED')

                    ) {


                        let getMaxWarrantyPercentage = await getOneDocument(questions, { thresholdCategory: getVarinatData.result.modelData.thresholdCategory, thresholdSubCategory: getVarinatData.result.modelData.thresholdSubCategory, 'questionCategoryData.gadgetSlug': getVarinatData.result.modelData.gadgetData.slug, "questionCategoryData.title": "Warranty" })


                        // console.log('checccasdasd');


                        let maxValue = Math.max(...getMaxWarrantyPercentage.result.options.map(x => x.score))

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
                const checkingValue = getVarinatData.result.maxValue -
                    parseInt(
                        getVarinatData.result.maxValue * (totalValueToReduce / 100)
                    ).toFixed(2);


                data.evaluatedValue = evaluatedValue

                req.body.evaluatedValue = evaluatedValue
                data.variantData = getVarinatData.result;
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

const getAnswersDetails = async (req, res) => {
    let data = {
        status: 0,
    };

    try {
        const { answerId } = req.body;
        if (!answerId) {
            data.message = "Missing answerId";
            return res.status(400).send(data);
        }

        const getAnswersDoc = await getOneDocument(answers, {
            _id: new mongoose.Types.ObjectId(answerId),
        });

        if (!getAnswersDoc || getAnswersDoc.status !== 1) {
            data.message = "Answer document not found";
            return res.status(404).send(data);
        }

        const result = getAnswersDoc.result;
        data.answerDetails = result;
        data.status = 1;

        if (result.isAllQuestionAnwered) {
            const getVarinatData = await getOneDocument(variant, {
                variantSlug: result.variantSlug,
            });

            if (!getVarinatData || getVarinatData.status !== 1) {
                data.message = "Variant not found";
                return res.status(404).send(data);
            }

            const variantData = getVarinatData.result;
            let totalValueToReduce = result.totalValueToReduce || 0;

            if (variantData?.modelData?.hasWarranty === false || !variantData.modelData?.hasWarranty) {
                const { gadgetData, thresholdCategory, thresholdSubCategory } = variantData.modelData;

                if (gadgetData?.slug === 'phone' || gadgetData?.slug === 'tablet') {
                    if (
                        (thresholdCategory === 'ios' && thresholdSubCategory === 'AMOLED') ||
                        (thresholdCategory === 'android' && ['AMOLED', 'LED'].includes(thresholdSubCategory))
                    ) {
                        const warrantyQuestion = await getOneDocument(questions, {
                            thresholdCategory,
                            thresholdSubCategory,
                            'questionCategoryData.gadgetSlug': gadgetData.slug,
                            "questionCategoryData.title": "Warranty"
                        });

                        if (warrantyQuestion?.result?.options?.length > 0) {
                            const maxValue = Math.max(...warrantyQuestion.result.options.map(x => x.score));
                            totalValueToReduce += maxValue;
                        }
                    }
                } else {
                    const warrantyQuestion = await getOneDocument(questions, {
                        thresholdCategory,
                        thresholdSubCategory,
                        'questionCategoryData.gadgetSlug': gadgetData.slug,
                        "questionCategoryData.title": "Warranty"
                    });

                    if (warrantyQuestion?.result?.options?.length > 0) {
                        const maxValue = Math.max(...warrantyQuestion.result.options.map(x => x.score));
                        totalValueToReduce += maxValue;
                    }
                }
            }

            let evaluatedValue;

            if (totalValueToReduce >= 100) {
                evaluatedValue = variantData.minValue || 0;
            } else {
                evaluatedValue = Math.round(
                    (variantData.maxValue - parseInt(
                        variantData.maxValue * (totalValueToReduce / 100)
                    )) / 10
                ) * 10;
            }

            data.variantData = variantData;
            data.evaluatedValue = evaluatedValue;
        }

        res.send(data);

    } catch (error) {
        data.status = 0;
        data.message = "An error occurred";
        data.error = error;
        console.log("Error in getAnswersDetails:", error);
        res.status(500).send(data);
    }
};



eventEmitter.on('updateReQuoteOrder', async (data) => {


    try {


        // console.log(req.body.eba)


        const getOrders = await getOneDocument(orders, { answeredId: data.answerId })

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


module.exports = {
    questionsList,
    answeredList,
    evaluationSummary,
    updateAnswers,
    getAnswersDetails

}