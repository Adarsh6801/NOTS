const { default: mongoose, Model, model } = require("mongoose")
const { getOneDocument, insertDocument, getAggregation, updateOneDocument, getDocument, updateAllDocument, deleteDocument } = require("../../Model/dbQuery")
const brands = require("../../Schema/brands.schema")
const series = require("../../Schema/series.schema")
const variant = require("../../Schema/variant.schema")
const modelSchema = require("../../Schema/model.schema")
const city = require("../../Schema/city.schema")
const state = require("../../Schema/state.schema")
const questions = require("../../Schema/questions.schema")
const gadgets = require("../../Schema/gadgets.schema")
const faq = require('../../Schema/faq.Schema')
const EventEmitter = require("events");

const eventEmitter = new EventEmitter();

const addSeries = async (req, res) => {
    let data = {
        status: 0
    }
    try {

        console.log(" req.body", req.body)
        let seriesSlug = req.body.seriesName.trim().toLowerCase().replace(/ /g, '_')
        let insertData = {
            brandId: req.body.brandId,
            gadgetId: req.body.gadgetId,
            seriesName: req.body.seriesName,
            seriesSlug: seriesSlug,


        }

        const getbrandData = await getOneDocument(brands, { _id: req.body.brandId })

        if (getbrandData && getbrandData.status == 1) {
            insertData.brandData = getbrandData.result
        }
        const getgadegetData = await getOneDocument(gadgets, { _id: req.body.gadgetId })


        if (getgadegetData && getgadegetData.status == 1) {
            insertData.gadgetData = getgadegetData.result
        }


        const insertSeries = await insertDocument(series, insertData)


        if (insertSeries && insertSeries.status == 1) {

            data.status = 1
            data.message = "series added successfully"
            data.result = insertSeries.result

            res.send(data)

        } else {

            data.message = "something went wring"


            res.send(data)
        }








    } catch (bug) {
        data.message = "something went wring"
        data.error = bug

        res.send(data)
        console.log("bug found in add series api", bug)
    }



}


const seriesList = async (req, res) => {
    let data = {}
    try {


        const { gadgetId, brandId } = req.body

        let condition = {}

        if (gadgetId && gadgetId != '') {
            condition['gadgetData._id'] = new mongoose.Types.ObjectId(gadgetId)
        }
        if (brandId && brandId != '') {
            condition['brandData._id'] = new mongoose.Types.ObjectId(brandId)
        }

        let getSeriesPipeLine = [
            {
                $match: condition
            },
            {
                $sort: {
                    seriesName: 1
                }
            }
        ]


        const getSeriesList = await getAggregation(series, getSeriesPipeLine)

        if (getSeriesList && getSeriesList.status == 1) {

            data.message = "series list found"
            data.result = getSeriesList.result
            data.status = 1
            res.send(data)
        } else {
            data.message = "series NOT list found"
            data.result = []
            data.status = 0
            res.send(data)
        }




    } catch (bug) {
        console.log("bug found in series list api", bug)
        data.message = "Somethimg went wrong"
        data.result = []
        data.status = 0
        res.send(data)
    }

}
const variantList = async (req, res) => {
    let data = {}
    try {


        const { gadgetId, brandId, seriesId } = req.body

        let condition = {}

        if (gadgetId && gadgetId != '') {
            condition['modelData.gadgetData._id'] = new mongoose.Types.ObjectId(gadgetId)
        }
        if (brandId && brandId != '') {
            condition['modelData.brandData._id'] = new mongoose.Types.ObjectId(brandId)
        }
        if (seriesId && seriesId != '') {
            condition['modelData.seriesData._id'] = new mongoose.Types.ObjectId(seriesId)
        }

        let getSeriesPipeLine = [
            {
                $match: condition
            },
            {
                $group: {
                    _id: '$modelData._id',
                    thresholdCategory: { $first: '$modelData.thresholdCategory' },
                    thresholdSubCategory: { $first: '$modelData.thresholdSubCategory' },
                    seriesModelName: { $first: '$seriesModelName' },
                    document: {
                        $push: {
                            modelId: '$modelData._id',
                            modelName: '$modelData.modelName',
                            modelSlug: '$modelData.modelSlug',
                            gadgetId: '$modelData.gadgetData._id',
                            gadgetName: '$modelData.gadgetData.gadgetName',
                            gadgetslug: '$modelData.gadgetData.slug',
                            variantName: '$name',
                            variantId: '$_id',
                            isActive: '$isActive',
                            variantmaxValue: '$maxValue',
                            variantminValue: '$minValue',
                            variantSlug: '$variantSlug',
                            thresholdCategory: '$thresholdCategory',
                            thresholdSubCategory: '$thresholdSubCategory',
                        }
                    }
                }
            }
        ]


        const getSeriesList = await getAggregation(variant, getSeriesPipeLine)

        if (getSeriesList && getSeriesList.status == 1) {

            data.message = "series list found"
            data.result = getSeriesList.result
            data.status = 1
            res.send(data)
        } else {
            data.message = "series NOT list found"
            data.result = []
            data.status = 0
            res.send(data)
        }




    } catch (bug) {
        console.log("bug found in series list api", bug)
        data.message = "Somethimg went wrong"
        data.result = []
        data.status = 0
        res.send(data)
    }

}

const updateVariants = async (req, res) => {
    const data = {};
    try {
        const { modelId, thresholdCategory, document } = req.body;
        console.log(req.body);

        if (!modelId || !document || !Array.isArray(document)) {
            return res.status(400).send({ status: 0, message: "Invalid input" });
        }
        let logs = []
        // Loop through each variant and update individually
        for (const variants of document) {
            const criteria = {
                _id: variants.variantId,
                name: variants.variantName
            };

            const updateData = {
                maxValue: variants.variantmaxValue,
                minValue: variants.variantminValue,
                isActive: variants.isActive ?? true,
                // thresholdCategory: thresholdCategory // optional: store on each variant or on model
            };

            let result = await updateOneDocument(variant, criteria, updateData);
            logs.push(result)
        }
        let updateModel = await updateOneDocument(modelSchema, { _id: modelId }, { thresholdCategory: thresholdCategory })
        console.log(logs, updateModel);

        data.status = 1;
        data.message = "Variants updated successfully";
        res.send(data);
    } catch (error) {
        console.error("Error updating variants:", error);
        res.send({
            status: 0,
            message: "Something went wrong while updating variants",
        });
    }
};

const updateCitySortOrder = async (req, res) => {

    try {

        const getCityList = await getDocument(state, {})

        // console.log(getCityList)

        // res.send(getCityList)


        for (let i = 0; i < getCityList.result.length; i++) {

            await updateOneDocument(state, { _id: getCityList.result[i]._id }, { sortOrder: i + 1 })

        }


        res.send(completed)

    } catch (bug) {

    }


}

const thresholdList = async (req, res) => {
    let data = {}
    try {


        const { gadgetSlug, thresholdCategory = '', thresholdSubCategory = '' } = req.body

        let condition = { "questionCategoryData.gadgetSlug": gadgetSlug }

        // console.log("thresholdCategory", thresholdCategory)

        if (thresholdCategory && thresholdCategory != '') {
            condition['thresholdCategory'] = thresholdCategory
        }
        if (thresholdSubCategory && thresholdSubCategory != '') {
            condition['thresholdSubCategory'] = thresholdSubCategory
        }

        // console.log("------------------------------------")
        // console.log(thresholdCategory, thresholdSubCategory)
        // console.log("------------------------------------")

        let questionPipeLine = [
            {
                $match: condition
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

        let questionList = await getAggregation(questions, questionPipeLine);


        if (questionList && questionList.status == 1) {

            data.status = 1
            data.message = "questions retrived successfully"
            data.result = questionList.result

            res.send(data)
        } else {
            data.status = 0
            data.message = "questions not retrived successfully"
            data.result = []

            res.send(data)
        }


    } catch (bug) {
        data.status = 0
        data.message = "something went wrong"
        data.bug = bug

        res.send(data)
        console.log("bug found in threshhold list", bug)
    }


}

const updateThresHold = async (req, res) => {


    try {


        const { document, questionCategoryTitle } = req.body



        for (let i = 0; i < document.length; i++) {



            await updateOneDocument(questions, { _id: new mongoose.Types.ObjectId(document[i]._id) }, { options: document[i].options })



        }
        eventEmitter.emit('updateAnswers', document, questionCategoryTitle)
        res.send({ status: 1, message: 'updated  successfully' })

    } catch (bug) {
        res.send({ status: 0, message: 'updated not successfully' })

        console.log("bug found in update threshold", bug)
    }
}

const XLSX = require('xlsx');
const fs = require('fs');
const answers = require("../../Schema/answers.schema")
const { deleteMany } = require("../../Schema/questionCategory.schema")
const cart = require("../../Schema/cart.schema")
const orders = require("../../Schema/orders.schema")


const updateScreenType = async (req, res) => {


    try {

        let mPipeline = [
            {
                $match: { 'modelData.gadgetData.slug': 'tv' }
            },
            {
                $project: {
                    '_id': {
                        $toString: '$_id'
                    },
                    'Gadget Name': '$modelData.gadgetData.gadgetName',
                    'series Model Name ': '$seriesModelName',
                    'Variant': '$name',
                    'Maximum Value': '$maxValue',
                    'Minimum Value': '$minValue',
                    'Threshold Category': '$modelData.thresholdCategory',
                    'Threshold Subcategory': '$modelData.thresholdSubCategory',
                }
            }
        ]

        const getModels = await getAggregation(variant, mPipeline)
        const data = getModels.result

        console.log("data", data)

        // Convert JSON to worksheet
        const worksheet = XLSX.utils.json_to_sheet(data);

        // Create a new workbook and append the worksheet
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

        // Write to file
        XLSX.writeFile(workbook, "tv_23_07_2025.xlsx");

        // const getGadgets = await getDocument(modelSchema, {})



        // for (let i = 0; i < getGadgets.result.length; i++) {


        //     const updateModelDocument = await updateOneDocument(modelSchema, { thresholdCategory:})
        //     const getvariantData = await getOneDocument(variant, { 'modelData._id': getGadgets.result[i]._id })


        //     // console.log(getvariantData.result)
        // }

        // const { modeldata } = req.body


        // for (let i = 0; i < modeldata.length; i++) {

        //     let modelSlug = modeldata[i].modelName.toLowerCase().replace(/ /g, '_')

        //     let displayType;
        //     if (modeldata[i].displayType == 'AMOLED' || modeldata[i].displayType == 'Dynamic AMOLED 2X' || modeldata[i].displayType == 'Super AMOLED 2X' || modeldata[i].displayType == 'Super AMOLED' || modeldata[i].displayType == 'Dynamic AMOLED' || modeldata[i].displayType == 'LTPO AMOLED' || modeldata[i].displayType == 'Super AMOLED Plus' || modeldata[i].displayType == 'Foldable AMOLED') {
        //         displayType = 'AMOLED'
        //     } else {
        //         displayType = 'LED'
        //     }


        //     const updateModel = await updateOneDocument(modelSchema, { modelSlug: modelSlug }, { thresholdCategory: displayType })

        // }


        // const getModels = await getDocument(modelSchema, {})



        // for (let i = 0; i < getModels.result.length; i++) {

        //     console.log("getModels.result[i]._id", getModels.result[i]._id)

        //     await updateAllDocument(variant, { 'modelData._id': getModels.result[i]._id }, { modelData: getModels.result[i] })


        // }

        res.send('completed')

    } catch (bug) {
        console.log("bug", bug)
    }


}
const getModelAndos = async (req, res) => {


    try {

        // let mPipeline = [
        //     {
        //         $match: { "gadgetData.slug": "tablet" }
        //     },
        //     // {
        //     //     $project: {
        //     //         'Model Name': '$modelName',
        //     //         'Display Type': '$thresholdCategory'
        //     //     }
        //     // }
        // ]

        // const getModels = await getAggregation(modelSchema, mPipeline)
        // const data = getModels.result

        // // Convert JSON to worksheet
        // const worksheet = XLSX.utils.json_to_sheet(data);

        // // Create a new workbook and append the worksheet
        // const workbook = XLSX.utils.book_new();
        // XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

        // // Write to file
        // XLSX.writeFile(workbook, "modelsScreentype.xlsx");

        const getGadgets = await getDocument(modelSchema, { "gadgetData.slug": "tablet" })



        for (let i = 0; i < getGadgets.result.length; i++) {


            // const updateModelDocument = await updateOneDocument(modelSchema, { thresholdCategory:})
            const getvariantData = await getOneDocument(variant, { 'modelData._id': getGadgets.result[i]._id })


            // console.log(getvariantData.result)
        }

        // const { modeldata } = req.body


        // for (let i = 0; i < modeldata.length; i++) {

        //     let modelSlug = modeldata[i].modelName.toLowerCase().replace(/ /g, '_')

        //     let displayType;
        //     if (modeldata[i].displayType == 'AMOLED' || modeldata[i].displayType == 'Dynamic AMOLED 2X' || modeldata[i].displayType == 'Super AMOLED 2X' || modeldata[i].displayType == 'Super AMOLED' || modeldata[i].displayType == 'Dynamic AMOLED' || modeldata[i].displayType == 'LTPO AMOLED' || modeldata[i].displayType == 'Super AMOLED Plus' || modeldata[i].displayType == 'Foldable AMOLED') {
        //         displayType = 'AMOLED'
        //     } else {
        //         displayType = 'LED'
        //     }


        //     const updateModel = await updateOneDocument(modelSchema, { modelSlug: modelSlug }, { thresholdCategory: displayType })

        // }


        // const getModels = await getDocument(modelSchema, {})



        // for (let i = 0; i < getModels.result.length; i++) {

        //     await updateAllDocument(variant, { 'modelData._id': getModels.result[i]._id }, { modelData: getModels.result[i] })


        // }

        res.send('completed')

    } catch (bug) {

    }


}

const faqQuesttion = async (req, res) => {

    try {


        const { faqdata } = req.body


        for (let i = 0; i < faqdata.length; i++) {

            await insertDocument(faq, { question: faqdata[i].question, answer: faqdata[i].answer })
        }

    } catch (bug) {

    }

}

eventEmitter.on('updateAnswers', async (document, questionCategoryTitle) => {



    // for (let i = 0; i < document.length; i++) {


    //     // console.log(document)

    // if order completed no chnages
    // if order in cart or in any other status in order will be upadted to new value

    const getOneDoc = await getDocument(answers, { 'answered.document._id': new mongoose.Types.ObjectId(document[0]._id) })
    // console.log("document", document)
    let newValue;
    let oldValue;
    for (let i = 0; i < getOneDoc.result.length; i++) {


        await deleteDocument(cart, { 'variant.variantSlug': getOneDoc.result[i].variantSlug })



        for (let j = 0; j < getOneDoc.result[i].answered.length; j++) {

            let newValueToReduce = 0;
            // console.log("getOneDoc", getOneDoc.result[i].answered[j].questionCategoryTitle == questionCategoryTitle)

            if (getOneDoc.result[i].answered[j].questionCategoryTitle == questionCategoryTitle) {

                // console.log()

                // console.log("document", document)

                for (let k = 0; k < getOneDoc.result[i].answered[j].document.length; k++) {

                    for (let m = 0; m < document.length; m++) {

                        if (getOneDoc.result[i].answered[j].document[k].title == document[m].title) {

                            getOneDoc.result[i].answered[j].document[k].options = document[m].options


                            // console.log("getOneDoc.result[i].answered[j].document[k]", getOneDoc.result[i].answered[j].document[k].selectedOptions)
                            if (getOneDoc.result[i].answered[j].document[k] && getOneDoc.result[i].answered[j].document[k].selectedOptions) {


                                for (let so = 0; so < getOneDoc.result[i].answered[j].document[k].selectedOptions.length; so++) {
                                    newValue = 0
                                    oldValue = 0

                                    for (let o = 0; o < document[m].options.length; o++) {






                                        if (document[m].options[o].key == getOneDoc.result[i].answered[j].document[k].selectedOptions[so].key) {
                                            // console.log("document[m].options[o].score", document[m].options[o].score)
                                            getOneDoc.result[i].answered[j].document[k].selectedOptions[so].score = document[m].options[o].score

                                            // console.log(typeof document[m].options[o].score)


                                            newValue += document[m].options[o].score
                                            oldValue += getOneDoc.result[i].answered[j].document[k].selectedOptions[so].score

                                            // newValueToReduce += parseInt(document[m].options[o].score)

                                        }


                                        // await deleteDocument(answers, { 'answered.document._id': new mongoose.Types.ObjectId(document[0]._id) })

                                    }
                                    // console.log("newValueToReduce", newValue, oldValue)
                                }
                            }
                        }


                    }




                    // let optionsOfDocuments = document.filter(x => x.title == getOneDoc.result[i].answered[j].document[k].title)



                }


                // getOneDoc.result[i].answered[j].document = document


                // 

                await updateOneDocument(answers, { _id: new mongoose.Types.ObjectId(getOneDoc.result[i]._id) }, { answered: getOneDoc.result[i].answered, totalValueToReduce: newValueToReduce })

            }


        }





        // 
        // console.log(getOneDoc.result[i]._id)ret
        // const getOrders = await getOneDocument(orders, { answeredId: new mongoose.Types.ObjectId(getOneDoc.result[i]._id), status: { $ne: 7 } })
        // // console.log(i)
        // if (getOrders && getOrders.status == 1) {


        //     let maxValue = getOrders.result.variant.maxValue


        //     const evaluatedValue = Math.round((maxValue - parseInt(
        //         maxValue * (newValueToReduce / 100)
        //     )) / 10
        //     ) * 10


        //     // console.log("getOrders.result._id", getOrders.result._id)


        //     await updateOneDocument(orders, { _id: getOrders.result._id }, { evaluatedValue: evaluatedValue, })


        // }

        // console.log("getOrders.status", getOneDoc.result[i].totalValueToReduce)


    }



    // await deleteDocument(answers, { 'answered.document._id': new mongoose.Types.ObjectId(document[0]._id) })
    //     // console.log("getOneDoc", getOneDoc.result)

    //     const result = await collection.updateOne(
    //         { "answered.document._id": new mongoose.Types.ObjectId(document[]._id) }, // match document
    //         {
    //             $set: {
    //                 "answered.$[].document.$[doc].options": document[i].options
    //             }
    //         },
    //         {
    //             arrayFilters: [
    //                 { "doc._id": new mongoose.Types.ObjectId(document[i]._id) }
    //             ]
    //         }
    //     );

    //     // if (getOneDoc.status == 1) {


    //     //     for (let j = 0; j < getOneDoc.result.answered.length; j++) {


    //     //         for (let k = 0; k < getOneDoc.result.answered[j].document.length; k++) {


    //     //             console.log("options1", getOneDoc.result.answered[j].document[k].options)
    //     //             console.log("options2", document[i].options)


    //     //         }



    //     //     }

    //     //     // }

    //     //     // await updateOneDocument(questions, { _id: new mongoose.Types.ObjectId(document[i]._id) }, { options: document[i].options })



    // }
    // const getAnswers = await getDocument(answers,)
    // for (let i = 0; i < document.length; i++) {
    // const result = await answers.collection.updateMany(
    //     { "answered.document._id": new mongoose.Types.ObjectId(document[i]._id) },
    //     {
    //         $set: {
    //             "answered.$[].document.$[doc].options": document[i].options
    //         }
    //     },
    //     {
    //         arrayFilters: [
    //             { "doc._id": new mongoose.Types.ObjectId(document[i]._id) }
    //         ]
    //     }
    // );

    // const getDoc = await getDocument(questions, { "answered.document._id": new mongoose.Types.ObjectId(document[0]._id) })



    // }

})
module.exports = { addSeries, seriesList, getModelAndos, updateThresHold, variantList, updateVariants, updateCitySortOrder, updateScreenType, faqQuesttion, thresholdList }