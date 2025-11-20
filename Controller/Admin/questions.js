const { default: mongoose } = require("mongoose")
const { getOneDocument, deleteDocument, insertDocument, updateOneDocument, getDocument, updateAllDocument } = require("../../Model/dbQuery")
const questionCategory = require("../../Schema/questionCategory.schema")
const questions = require("../../Schema/questions.schema")
const gadgets = require("../../Schema/gadgets.schema")
const brands = require("../../Schema/brands.schema")
const series = require("../../Schema/series.schema")
const model = require("../../Schema/model.schema")
const variant = require("../../Schema/variant.schema")
const pincodes = require("../../Schema/pincode.schema")
let axios = require('axios')
const xlsx = require('xlsx')
const fs = require('fs')
const path = require('path')
const pincodesNew = require("../../Schema/pincodesNew.schema")
const { getPincode } = require("./location")
// const questions = require("../../Schema/questions.schema")
// const allQuest = require('.././../all_questions.json')
const addUpdateQuestionCategories = async (req, res) => {



    const { title, questionCategoryValue, questionCatOrder, subTitle, gadgetId, gadgetSlug } = req.body
    let data = {
        status: 0
    }
    let addUpdateData = {
        title,
        gadgetSlug,
        questionCatOrder,
        questionCategoryValue,
        subTitle,
        gadgetId
    }

    try {


        if (req.body.questionCategoryId) {


            let updateQuestionCat = await updateOneDocument(questionCategory, { _id: new mongoose.Types.ObjectId(req.body.questionCategoryId) }, addUpdateData)

            if (updateQuestionCat && updateQuestionCat.status == 1) {

                data.status = 1
                data.message = "Question Category updated Successfully"

                res.send(data)

            } else {

                data.message = "something went wrong"
                res.send(data)
            }



        } else {

            let addQuestionCat = await insertDocument(questionCategory, addUpdateData)

            if (addQuestionCat && addQuestionCat.status == 1) {

                data.status = 1
                data.message = "Question Category added successfully"
                data.result = addQuestionCat.result
                res.send(data)

            } else {

                data.message = "something went wrong"
                data.result = result
                res.send(data)

            }

        }

    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug
        res.send(data)
        console.log("bug found in add update quesition categories", bug)
    }

}


const editQuestionCategories = async (req, res) => {

    const { questionCatId } = req.body
    let data = {
        status: 0
    }
    try {

        let questionCatData = await getOneDocument(questionCategory, { _id: new mongoose.Types.ObjectId(questionCatId) })

        if (questionCatData && questionCatData.status == 1) {

            data.status = 1
            data.message = "questioncat retrived successfully"
            data.result = questionCatId.result
            res.send(data)
        } else {


            data.message = "something went wrong"
            res.send(data)

        }

    } catch (bug) {
        data.message = "something went wrong"
        res.send
        console.log("bug found in eedit queston", bug)
    }

}

const deleteQuestionCategories = async (req, res) => {
    let data = {
        status: 0
    }
    try {

        const { questionCatId } = req.body

        let deleteQuestionCat = await deleteDocument(questionCategory, { _id: new mongoose.Types.ObjectId(questionCatId) })


        if (deleteQuestionCat && deleteQuestionCat.status == 1) {
            data.status = 1
            data.message = "Question Cat deleted successfully"
            res.send(data)
        } else {
            data.message = "something went wrong"
            res.send(data)
        }

    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug
        res.send(data)
        console.log("bug found in delete question cat", bug)
    }

}

const addUpateQuestions = async (req, res) => {
    let data = {
        status: 0
    }
    const { title, subTitle, options, questionCatId, QuestioId, questionOrder } = req.body

    let slug = title.toLowerCase().replace(/ /g, '-')

    let addUpdateData = { title, subTitle, options, slug, questionOrder }
    try {

        if (QuestioId) {



            let updateQuestions = await updateOneDocument(questions, { _id: new mongoose.Types.ObjectId(QuestioId) }, addUpdateData)
            if (updateQuestions && updateQuestions.status == 1) {

                data.status = 1
                data.message = "questions updated successfully"
                res.send(data)

            } else {
                data.status = 0
                data.message = "something went wrong"
                res.send(data)
            }

        } else {

            let questionCategoryData = await getOneDocument(questionCategory, { _id: new mongoose.Types.ObjectId(questionCatId) })


            if (questionCategoryData && questionCategoryData.status == 1) {
                addUpdateData.questionCategoryData = questionCategoryData.result
            }


            let addQuestions = await insertDocument(questions, addUpdateData)

            if (addQuestions && addQuestions.status == 1) {

                data.status = 1
                data.message = "questions added successfully"
                data.result = addQuestions.result
                res.send(data)

            } else {
                data.status = 0
                data.message = "something went wrong"
                res.send(data)
            }



        }

    } catch (bug) {

        data.message = "something went wrong"
        data.error = bug

        res.send(data)
        console.log("bug found in add update questions", bug)
    }
}

const addAllData = async (req, res) => {

    try {

        let totalData = req.body


        if (totalData.length > 0) {


            for (let i = 0; i < totalData.length; i++) {
                let brandsArray = []

                if (totalData[i].Brands && totalData[i].Brands.length > 0) {

                    for (let j = 0; j < totalData[i].Brands.length; j++) {



                        const checkDupBrand = await getOneDocument(brands, { brandName: totalData[i].Brands[j].Name })


                        if (checkDupBrand.status != 1) {

                            let brandSlug = totalData[i].Brands[j].Name.toLowerCase().replace(/ /, '_')
                            let addBrandobj = {
                                brandName: totalData[i].Brands[j].Name,

                                brandImage: totalData[i].Brands[j].ThumbnailPath,
                                slug: brandSlug,
                                refNo: totalData[i].Brands[j].Id

                            }

                            const insertBrands = await insertDocument(brands, addBrandobj)

                            if (insertBrands && insertBrands.status == 1) {
                                brandsArray.push(insertBrands.result._id)
                            }
                        } else {
                            brandsArray.push(checkDupBrand.result._id)
                        }



                    }

                }

                // console.log(brandsArray)

                const checkGadgetsDup = await getOneDocument(gadgets, { refNo: totalData[i].Id })

                if (checkGadgetsDup.status != 1) {
                    let gadgetSlug = totalData[i].Name.toLowerCase().replace(/ /g, '_')

                    let addGadgetsDoc = {
                        gadgetName: totalData[i].Name,
                        slug: gadgetSlug,
                        refNo: totalData[i].Id,
                        gadgetImage: totalData[i].ThumbnailPath,
                        brands: brandsArray
                    }

                    const addGadgets = await insertDocument(gadgets, addGadgetsDoc)
                }




            }







        }
        res.send(req.body.length)



        // const addGadegtData = await insertDocument

    } catch (bug) {
        console.log("bug found in api", bug)
    }

}

const addSeriesModelQuery = async (req, res) => {

    try {
        let errorLinks = []
        const getGad = await getDocument(gadgets, {})
        for (let gad = 0; gad < getGad.result.length; gad++) {


            const getBran = await getDocument(brands, { _id: { $in: getGad.result[gad].brands } })


            // if (getBran && getBran.status == 1) {

            // }


            for (let bran = 0; bran < getBran.result.length; bran++) {

                try {

                    let response = await axios.get(`https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json?ln=in-en&location=a.e-college&device=sell-old-${getGad.result[gad].slug}&brandId=${getBran.result[bran].slug}`)

                    // console.log(`https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json?ln=in-en&location=a.e-college&device=sell-old-${getGad.result[gad].slug}&brandId=${getBran.result[bran].slug}`)
                    // https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getGad.result[gad].slug}/${getGad.result[gad].slug}.json?ln=in-en&location=a.e-college&device=sell-old-${getGad.result[gad].slug}&brandId=${getBran.result[bran].slug}

                    // https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json

                    // https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-phone/apple.json?ln=in-en&location=a.e-college&device=sell-old-phone&brandId=apple

                    //  https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-phone/phone.json?ln=in-en&location=a.e-college&device=sell-old-phone&brandId=apple

                    for (let i = 0; i < response.data.pageProps.selectSeries.length; i++) {

                        let seriesSlug = response.data.pageProps.selectSeries[i].Name.toLowerCase().replace(/ /g, '_')
                        let addSeriess = {
                            seriesName: response.data.pageProps.selectSeries[i].Name,
                            seriesSlug,
                            gadgetData: getGad.result[gad],
                            brandData: getBran.result[bran],
                            code: response.data.pageProps.selectSeries[i].Id

                        }



                        const addSeries = await insertDocument(series, addSeriess)


                    }

                    for (let j = 0; j < response.data.pageProps.selectModel.length; j++) {

                        let modelSlug = response.data.pageProps.selectModel[j].Name.toLowerCase().replace(/ /g, '_')
                        // const getBrandData = await getOneDocument(brands, { slug: brandslug })
                        // const getgadgetData = await getOneDocument(gadgets, { slug: deviceSlug })
                        const getSeriesData = await getOneDocument(series, { code: response.data.pageProps.selectModel[j].BrandSeriesId })


                        console.log("getSeriesData.result", getSeriesData.result)
                        let addModelOBJ = {
                            modelName: response.data.pageProps.selectModel[j].Name,
                            modelSlug,
                            gadgetData: getGad.result[gad],
                            brandData: getBran.result[bran],
                            seriesData: getSeriesData.result,
                            modelImage: response.data.pageProps.selectModel[j].ThumbnailPath,
                            // code: selectSeries[j].Id

                        }



                        const addSeries = await insertDocument(model, addModelOBJ)
                        // console.log(getBran.result)





                        // const { brandslug, deviceSlug, selectSeries, selectModel } = req.body











                        // }


                        // for (let j = 0; j < selectModel.length; j++) {

                        //     let modelSlug = selectModel[j].Name.toLowerCase().replace(/ /g, '_')

                        //     const getSeriesData = await getOneDocument(series, { code: selectModel[j].BrandSeriesId })
                        //     let addModelOBJ = {
                        //         modelName: selectModel[j].Name,
                        //         modelSlug,
                        //         gadgetData: getgadgetData.result,
                        //         brandData: getBrandData.result,
                        //         seriesData: getSeriesData.result,
                        //         modelImage: selectModel[j].ThumbnailPath,
                        //         // code: selectSeries[j].Id

                        //     }



                        //     const addModel = await insertDocument(model, addModelOBJ)


                        // }





                    }
                } catch (bug) {
                    console.log("bug", bug)
                }

                //  

                // console.log(response.data)


            }
        }
        res.send("completed")
    } catch (bug) {

        console.log("bug found in add series model api", bug)

    }


}
// const addSeriesModelQuery = async (req, res) => {

//     try {
//         let errorLinks = []
//         const getGad = await getDocument(gadgets, {})
//         for (let gad = 0; gad < getGad.result.length; gad++) {


//             const getBran = await getDocument(brands, { _id: { $in: getGad.result[gad].brands } })


//             // if (getBran && getBran.status == 1) {

//             // }


//             for (let bran = 0; bran < getBran.result.length; bran++) {

//                 try {

//                     // https://www.dofy.in/_next/data/emY2U-2JgXBVJELayCELO/in-en/adambakkam/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json?ln=in-en&location=adambakkam&device=sell-old-${getGad.result[gad].slug}&brandId=${getBran.result[bran].slug}

//                     let response = await axios.get(`https://www.dofy.in/_next/data/emY2U-2JgXBVJELayCELO/in-en/adambakkam/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json?ln=in-en&location=adambakkam&device=sell-old-${getGad.result[gad].slug}&brandId=${getBran.result[bran].slug}`)
//                     // let response = await axios.get(`https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getGad.result[gad].slug}/${getBran.result[bran].slug}.json`)



//                     for (let j = 0; j < response.data.pageProps.selectModel.length; j++) {

//                         let modelSlug = response.data.pageProps.selectModel[j].Name.toLowerCase().replace(/ /g, '_')
//                         // const getBrandData = await getOneDocument(brands, { slug: brandslug })
//                         // const getgadgetData = await getOneDocument(gadgets, { slug: deviceSlug })
//                         // const getSeriesData = await getOneDocument(model, { code: response.data.pageProps.selectModel[j].BrandSeriesId })
//                         let addModelOBJ = {
//                             modelName: response.data.pageProps.selectModel[j].Name,
//                             modelSlug,
//                             gadgetData: getGad.result[gad],
//                             brandData: getBran.result[bran],
//                             // seriesData: getSeriesData.result,
//                             modelImage: response.data.pageProps.selectModel[j].ThumbnailPath,
//                             code: response.data.pageProps.selectModel[j].BrandSeriesId

//                         }



//                         const addSeries = await insertDocument(model, addModelOBJ)
//                         // console.log(getBran.result)





//                         // const { brandslug, deviceSlug, selectSeries, selectModel } = req.body











//                         // }


//                         // for (let j = 0; j < selectModel.length; j++) {

//                         //     let modelSlug = selectModel[j].Name.toLowerCase().replace(/ /g, '_')

//                         //     const getSeriesData = await getOneDocument(series, { code: selectModel[j].BrandSeriesId })
//                         //     let addModelOBJ = {
//                         //         modelName: selectModel[j].Name,
//                         //         modelSlug,
//                         //         gadgetData: getgadgetData.result,
//                         //         brandData: getBrandData.result,
//                         //         seriesData: getSeriesData.result,
//                         //         modelImage: selectModel[j].ThumbnailPath,
//                         //         // code: selectSeries[j].Id

//                         //     }



//                         //     const addModel = await insertDocument(model, addModelOBJ)


//                         // }





//                     }

//                     for (let i = 0; i < response.data.pageProps.selectSeries.length; i++) {
//                         const getModelData = await getOneDocument(model, { code: response.data.pageProps.selectSeries[i].Id })

//                         let seriesSlug = response.data.pageProps.selectSeries[i].Name.toLowerCase().replace(/ /g, '_')
//                         let addSeriess = {
//                             seriesName: response.data.pageProps.selectSeries[i].Name,
//                             seriesSlug,
//                             gadgetData: getGad.result[gad],
//                             brandData: getBran.result[bran],
//                             modelData: getModelData.result,
//                             code: response.data.pageProps.selectSeries[i].Id

//                         }



//                         const addSeries = await insertDocument(series, addSeriess)


//                     }
//                 } catch (bug) {
//                     console.log("bug found", bug)
//                 }

//                 //  

//                 // console.log(response.data)


//             }
//         }
//         res.send("completed")
//     } catch (bug) {

//         console.log("bug found in add series model api", bug)

//     }


// }
const addVariant = async (req, res) => {

    try {


        const { modelSlug, selectVariant } = req.body

        const getModelData = await getDocument(model, {})




        for (let i = 0; i < getModelData.result.length; i++) {


            let modelSlug = getModelData.result[i].modelSlug.replace(/_/g, '-').replace(/[()+]/g, '')
            // console.log(getModelData.result[i].modelSlug)
            // if (i == 990 || i == 1092 || i == 1094 || i == 1096 || i == 1098 || i == 1100 || i == 1102 || i == 1104 || i == 1106 || i == 1120 || i == 1121 || i == 1122 || i == 1123 || i == 1125 || i == 1126 || i == 1127) {
            //     console.log("------------", i)
            //     console.log(`https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json`)
            // } else {


            try {

                // 
                let responseLink = await axios.get(`https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json?ln=in-en&location=a.e-college&device=sell-old-${getModelData.result[i].gadgetData.slug}&brandId=${getModelData.result[i].brandData.slug}&modelId=${modelSlug}`)

                // 
                // 

                //  https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json

                if (responseLink.status == 200) {
                    if (responseLink.data.pageProps.selectVariant.length == 0) {
                        // console.log("log from length 0", getModelData.result[i].modelName)

                        const getOneModel = await getOneDocument(model, { _id: getModelData.result[i]._id })
                        let variantSlug = (getOneModel.result.gadgetData.gadgetName + getOneModel.result.seriesData.seriesName + getOneModel.result.modelName).toLowerCase().replace(/ /g, '_')
                        // console.log(getOneModel.result)
                        let variantAdd = {
                            modelData: getOneModel.result,
                            seriesModelName: getOneModel.result.seriesData.seriesName + " " + getOneModel.result.modelName,
                            name: 'No Variant',
                            variantSlug: variantSlug,
                            maxValue: 25000,
                            minValue: 10000

                        }

                        let addModelData = await insertDocument(variant, variantAdd)
                    }
                    // console.log("correct i", i)
                    for (let j = 0; j < responseLink.data.pageProps.selectVariant.length; j++) {

                        let variantSlug = (responseLink.data.pageProps.selectVariant[j].SeriesModelName + responseLink.data.pageProps.selectVariant[j].Name).toLowerCase().replace(/ /g, '_')

                        const getOneModel = await getOneDocument(model, { _id: getModelData.result[i]._id })
                        // console.log(getOneModel.result)
                        let variantAdd = {
                            modelData: getOneModel.result,
                            seriesModelName: responseLink.data.pageProps.selectVariant[j].SeriesModelName,
                            name: responseLink.data.pageProps.selectVariant[j].Name,
                            variantSlug: variantSlug,
                            maxValue: responseLink.data.pageProps.selectVariant[j].MaximumValue,
                            minValue: responseLink.data.pageProps.selectVariant[j].MinimumValue ? responseLink.data.pageProps.selectVariant[j].MinimumValue : 0

                        }

                        let addModelData = await insertDocument(variant, variantAdd)
                    }


                } else {
                    console.log("log from else", getModelData.result.modelName)
                }

            } catch (bug) {

                console.log("incorrect i", i)


                const getOneModel = await getOneDocument(model, { _id: getModelData.result[i]._id })
                let variantSlug = (getOneModel.result.modelName + getOneModel.result.gadgetData.gadgetName + getOneModel.result.seriesData.seriesName + 'no variant').toLowerCase().replace(/ /g, '_')
                // console.log(getOneModel.result)
                let variantAdd = {
                    modelData: getOneModel.result,
                    seriesModelName: 'No Series',
                    name: 'No Variant',
                    variantSlug: variantSlug,
                    maxValue: 10000,
                    minValue: 1000

                }

                let addModelData = await insertDocument(variant, variantAdd)

                // console.log(`https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json`)

            }
            // console.log(responseLink.status, getModelData.result.length, i)



            // }

            // if (i != 990 || i != 1091) {
            // console.log(`https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json`)

            // 
            // }






        }


        res.send("completed")














        // let addvariant = 



    } catch (bug) {

        console.log("bug found in add variant", bug)
    }
}

const addPicodes = async (req, res) => {

    try {

        // let apiKey = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ1c2VyX2lkIjoxNjgsImdlbmVyYXRlZF9vbiI6IjIwMjUtMDUtMDZUMDc6NTg6MzAuMjE1OTU1WiJ9.uFkOum4lk96LxvkDnzDhd8yJfmapEakL1Ze2GLcw_00'
        // for (let i = 0; i < req.body.length; i++) {

        //     let data = await axios.get(`https://indianpincodes.co.in/api/pincode/${req.body.length}`, {
        //         headers: {
        //             'Authorization': `Bearer ${apiKey}`
        //         }
        //     })


        //     const getState = await getOneDocument(pincodes, { slug: data.data.state.toLowerCase().replace(/ /g, '_') })

        //     console.log("data", data.data.state)
        //     // https://www.postpincode.in/api/getCityName.php?pincode={PINCODE}s

        // }

        // let addPinCodesData = {}
        // const addPinCode = await insertDocument(pincodes, addPinCodesData)

        res.send("added successfully")


    } catch (bug) {

        console.log("bug found in add pincodes", bug)
    }

}

// const addQuestionsFile = async (req, res) => {

//     try {
//         const filePath = req.file.path;

//         // Read Excel file
//         const workbook = xlsx.readFile(filePath);
//         const sheetName = workbook.SheetNames[0];
//         const worksheet = workbook.Sheets[sheetName];
//         const jsonData = xlsx.utils.sheet_to_json(worksheet);

//         // Optional: Save to JSON file
//         fs.writeFileSync('output.json', JSON.stringify(jsonData, null, 2));

//         // Clean up uploaded file
//         fs.unlinkSync(filePath);

//         res.json({ success: true, data: jsonData });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ success: false, message: 'Failed to process file.' });
//     }
//     // console.log(req.files)

// }
// const addQuestionsFile = async (req, res) => {
//     try {
//         const filePath = req.file.path;
//         const workbook = xlsx.readFile(filePath);
//         const result = {};

//         workbook.SheetNames.forEach(sheetName => {
//             const sheet = workbook.Sheets[sheetName];
//             const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });
//             const questions = [];
//             let currentQuestion = null;

//             data.forEach(row => {
//                 if (row['Question']) {
//                     if (currentQuestion) questions.push(currentQuestion);

//                     currentQuestion = {
//                         category: row['Category Name'] || "",
//                         question: row['Question'],
//                         sub_heading: row['Sub Heading'] || "",
//                         answer_type: row['Answer Type'] || "",
//                         display_type: row['Display Type'] || "",
//                         // Question_Order: row['Question Order'] || "",
//                         options: []
//                     };

//                     if (row['Options']) {
//                         let randomNumber = Math.floor(Math.random() * 6) + 1
//                         currentQuestion.options.push({
//                             name: row['Options'],
//                             key: row['Options'],
//                             score: parseInt(row['Score']) || randomNumber,
//                             image: row['Image'] || "",
//                             hasImage: !!row['Image']
//                         });
//                     }
//                 } else if (currentQuestion && row['Options']) {

//                     let randomNumber = Math.floor(Math.random() * 6) + 1
//                     currentQuestion.options.push({
//                         name: row['Options'],
//                         key: row['Options'],
//                         score: parseInt(row['Score']) || randomNumber,
//                         image: row['Image'] || "",
//                         hasImage: !!row['Image']
//                     });
//                 }
//             });

//             if (currentQuestion) questions.push(currentQuestion);

//             result[sheetName] = questions;
//         });

//         fs.writeFileSync('all_questions.json', JSON.stringify(result, null, 2));
//         fs.unlinkSync(filePath);


//         // const alQuest = JSON.parse(fs.readFileSync(path.join(__dirname, '../../all_questions.json'), 'utf-8', (err, data) => { }))




//         // for (let i = 0; i < result.Phone; i++) {
//         //     console.log(result.Phone)
//         // }

//         // console.log("allQuest", allQuest)

//         res.json({ success: true, data: result });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ success: false, message: 'Failed to process file.' });
//     }
// };
const addQuestionsFile = async (req, res) => {
    try {
        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        const result = {};

        // workbook.SheetNames.forEach(sheetName => {
        //     const sheet = workbook.Sheets[sheetName];
        //     const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });
        //     const questions = [];
        //     let currentQuestion = null;
        //     let enforceImageFlag = false;

        //     data.forEach(row => {
        //         const hasQuestion = row['Question'];
        //         let randomNumber = Math.floor(Math.random() * 6) + 1
        //         const buildOption = (optRow) => {
        //             const name = String(optRow['Options'] || "").trim();
        //             return {
        //                 name,
        //                 key: name.toLowerCase().replace(/ /g, "_"),
        //                 score: optRow['Score'] || randomNumber,
        //                 image: optRow['Image'] || "",
        //                 hasImage: enforceImageFlag,
        //                 isCompleted: optRow['Dependency'] === "finished"
        //             };
        //         };

        //         if (hasQuestion) {
        //             if (currentQuestion) questions.push(currentQuestion);

        //             enforceImageFlag = !!row['Image'];

        //             currentQuestion = {
        //                 category: row['Category Name'] || "",
        //                 question: row['Question'],
        //                 sub_heading: row['Sub Heading'] || "",
        //                 answer_type: row['Answer Type'] || "",
        //                 display_type: row['Display Type'] || "",
        //                 options: []
        //             };

        //             if (row['Options']) {
        //                 currentQuestion.options.push(buildOption(row));
        //             }
        //         } else if (currentQuestion && row['Options']) {
        //             currentQuestion.options.push(buildOption(row));
        //         }
        //     });

        //     if (currentQuestion) questions.push(currentQuestion);
        //     result[sheetName] = questions;
        // });


        workbook.SheetNames.forEach(sheetName => {
            const sheet = workbook.Sheets[sheetName];
            const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });
            const questions = [];
            let currentQuestion = null;
            let enforceImageFlag = false;

            data.forEach(row => {
                const hasQuestion = row['Question'];
                let randomNumber = Math.floor(Math.random() * 6) + 1;

                const buildOption = (optRow) => {
                    const name = String(optRow['Options'] || "").trim();
                    return {
                        name,
                        key: name.toLowerCase().replace(/ /g, "_"),
                        score: optRow['Score'] || randomNumber,
                        image: optRow['Image'] || "",
                        hasImage: enforceImageFlag,
                        isCompleted: optRow['Dependency'] === "finished"
                    };
                };

                if (hasQuestion) {
                    if (currentQuestion) questions.push(currentQuestion);

                    enforceImageFlag = !!row['Image'];
                    const hasParentDep = !!row['Parent Dependency'];

                    currentQuestion = {
                        category: row['Category Name'] || "",
                        question: row['Question'],
                        sub_heading: row['Sub Heading'] || "",
                        answer_type: row['Answer Type'] || "",
                        display_type: row['Display Type'] || "",
                        // thresholdCategory: 'ios',
                        // thresholdSubCategory: 'LED',
                        hasParentDependency: hasParentDep,
                        options: []
                    };

                    if (hasParentDep) {
                        const parentCategories = row['Parent Category'] || "";

                        currentQuestion.parentQuestionSlugs = parentCategories
                            .split(",")
                            .map(s => s.trim().toLowerCase().replace(/\s/g, "_").replace(/\?/g, ""))
                            .map(s => s.replace(/\?/g, ""))
                            .filter(Boolean); // remove empty values


                        currentQuestion.parentOption = row['Parent Option'] ? row['Parent Option'].toLowerCase().replace(/ /g, "_") : "";
                    }

                    if (row['Options']) {
                        currentQuestion.options.push(buildOption(row));
                    }
                } else if (currentQuestion && row['Options']) {
                    currentQuestion.options.push(buildOption(row));
                }
            });

            if (currentQuestion) questions.push(currentQuestion);
            result[sheetName] = questions;
        });


        fs.writeFileSync('all_questions.json', JSON.stringify(result, null, 2));
        fs.unlinkSync(filePath);

        res.json({ success: true, data: result });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to process file.' });
    }
};
const addQuestionsData = async (req, res) => {
    const alQuest = JSON.parse(fs.readFileSync(path.join(__dirname, '../../all_questions.json'), 'utf-8'))


    for (let key in alQuest) {

        // console.log("key", key)

        for (let i = 0; i < alQuest[key].length; i++) {
            // let keyOf = key.toLowerCase().replace(/ /g, '-')
            let catSlug = (key + "_" + alQuest[key][i].category).toLowerCase().replace(/ /g, '_')

            // console.log("catSlug", catSlug)

            const checkQuestionCategory = await getOneDocument(questionCategory, { slug: catSlug })

            let gadgetSlug = key.toLowerCase().replace(/ /g, '_')
            const gadgetData = await getOneDocument(gadgets, { slug: gadgetSlug })
            if (checkQuestionCategory.status == 0) {


                console.log(alQuest[key][i].Question_Order)
                let addCheckingQuestionObj = {

                    title: alQuest[key][i].category,
                    slug: catSlug,

                    // questionCategoryValue: 1 + 1,
                    // subTitle: String,
                    gadgetId: gadgetData.result._id,
                    gadgetSlug: gadgetData.result.slug,
                    questionCatOrder: i + 1
                }

                const addCategories = await insertDocument(questionCategory, addCheckingQuestionObj)

                if (addCategories && addCategories.status == 1) {
                    let questionCategoryData = await getOneDocument(questionCategory, { _id: addCategories.result._id })

                    let addQuestObj = {
                        questionCategoryData: addCategories.result,
                        title: alQuest[key][i].question,
                        subTitle: alQuest[key][i].sub_heading,
                        slug: alQuest[key][i].question.toLowerCase().replace(/\s/g, "_").replace(/\?/g, ""),
                        // '_' + 'android' + '_' + 'amoled'
                        questionOrder: i + 1,
                        selectionType: alQuest[key][i].answer_type,
                        displayType: alQuest[key][i].display_type,
                        // thresholdSubCategory: alQuest[key][i].thresholdSubCategory,
                        // thresholdCategory: alQuest[key][i].thresholdCategory,
                        parentQuestionSlugs: alQuest[key][i].parentQuestionSlugs,
                        parentOption: alQuest[key][i].parentOption,
                        hasParentDependency: alQuest[key][i].hasParentDependency,
                        options: alQuest[key][i].options


                    }
                    const addQuestions = await insertDocument(questions, addQuestObj)
                }



            } else {


                let questionCategoryData = await getOneDocument(questionCategory, { _id: checkQuestionCategory.result._id })

                let addQuestObj = {
                    questionCategoryData: questionCategoryData.result,
                    title: alQuest[key][i].question,
                    subTitle: alQuest[key][i].sub_heading,
                    slug: alQuest[key][i].question.toLowerCase().replace(/\s/g, "_").replace(/\?/g, ""),
                    // + '_' + 'android' + '_' + 'amoled'
                    questionOrder: i + 1,
                    selectionType: alQuest[key][i].answer_type,
                    displayType: alQuest[key][i].display_type,
                    parentQuestionSlugs: alQuest[key][i].parentQuestionSlugs,
                    parentOption: alQuest[key][i].parentOption,
                    hasParentDependency: alQuest[key][i].hasParentDependency,
                    // thresholdSubCategory: alQuest[key][i].thresholdSubCategory,
                    // thresholdCategory: alQuest[key][i].thresholdCategory,
                    options: alQuest[key][i].options


                }
                const addQuestions = await insertDocument(questions, addQuestObj)


            }

            // console.log(checkQuestionCategory.status)

            // console.log(alQuest[key][i].category)


        }


    }
    res.send("completed")
}


const addaddImagesQuestions = async (req, res) => {

    try {

        const getQuestions = await getDocument(questions, {})



        for (let i = 0; i < getQuestions.result.length; i++) {


            // if (getQuestions.result[i].selectionType == 'Multiple') {


            for (let j = 0; j < getQuestions.result[i].options.length; j++) {

                // console.log(getQuestions.result[i].options[j])
                if (getQuestions.result[i].options[j].hasImage == true) {

                    getQuestions.result[i].options[j].image = 'question_image/' + getQuestions.result[i].questionCategoryData.gadgetSlug + "_" + getQuestions.result[i].options[j].key + '.svg'
                }

            }

            // console.log(getQuestions.result[i]._id)

            const updateOptionsImage = await updateOneDocument(questions, { _id: getQuestions.result[i]._id }, { options: getQuestions.result[i].options })
            // break

            // } else {
            //     for (let j = 0; j < getQuestions.result[i].options.length; j++) {

            //         // console.log(getQuestions.result[i].options[j])
            //         getQuestions.result[i].options[j].image = ""
            //         // getQuestions.result[i].questionCategoryData.gadgetSlug + "_" + getQuestions.result[i].options[j].key.toLowerCase().replace(/ /g, '_')

            //     }
            //     const updateOptionsImage = await updateOneDocument(questions, { _id: getQuestions.result[i]._id }, { options: getQuestions.result[i].options })

            // }

        }


        res.send("completed")



    } catch (bug) {
        console.log()
    }
}

const addPincodes = async (req, res) => {

    try {

        const { pincodesArray } = req.body
        // console.log("getpincodes", pincodesArray.length)


        for (let p = 0; p < pincodesArray.length; p++) {

            const getpincodes = await getDocument(pincodes, { code: pincodesArray[p] })

            // console.log("getpincodes", getpincodes.result)





            if (getpincodes && getpincodes.result && getpincodes.result.length > 0) {

                for (let j = 0; j < getpincodes.result.length; j++) {


                    let updateObject = {
                        code: getpincodes.result[j].code,
                        name: getpincodes.result[j].name,
                        type: getpincodes.result[j].type,
                        slug: getpincodes.result[j].name.toLowerCase().replace(/ /g, '_') + '_tirupur', //_tirupur was a district name

                        parent_id: new mongoose.Types.ObjectId('689de0ef810b47cf93d579a4'),
                        status: 1





                    }

                    console.log(updateObject)
                    await updateOneDocument(pincodes, { _id: getpincodes.result[j]._id }, updateObject)



                }

            }

            // return

            // // for (let i = 0; i < getpincodes.result.length; i++) {

            // console.log(getpincodes.result[i].code)

            // if (getpincodes && getpincodes.status == 1) {


            // try {

            //     const getPincodeAPi = await axios.get(`https://api.postalpincode.in/pincode/${pincodesArray[p]}`)




            //     if (getPincodeAPi.data[0].Status == 'Success') {

            //         for (let j = 0; j < getPincodeAPi.data[0].PostOffice.length; j++) {

            //             // console.log(getPincodeAPi.data[0].PostOffice[j])

            //             //                     {
            //             //   Name: 'Mandamarri R.S.',
            //             //   Description: null,
            //             //   BranchType: 'Branch Post Office',
            //             //   DeliveryStatus: 'Delivery',
            //             //   Circle: 'Andhra Pradesh',
            //             //   District: 'Adilabad',
            //             //   Division: 'Adilabad',
            //             //   Region: 'Hyderabad',
            //             //   Block: 'Mandamarri',
            //             //   State: 'Telangana',
            //             //   Country: 'India',
            //             //   Pincode: '504231'
            //             // }

            //             let insertObj = {
            //                 code: getPincodeAPi.data[0].PostOffice[j].Pincode,
            //                 name: getPincodeAPi.data[0].PostOffice[j].Name,
            //                 type: 'pincode',
            //                 slug: getPincodeAPi.data[0].PostOffice[j].Name.toLowerCase().replace(/ /g, '_') + "_" + getPincodeAPi.data[0].PostOffice[j].District.toLowerCase().replace(/ /g, '_'),

            //                 parent_id: new mongoose.Types.ObjectId('676d0d2ff73eb7fb66369fc7'),


            //             }



            //             // console.log(insertObj)


            //             const findDupPincode = await getOneDocument(pincodes, { slug: insertObj.slug, code: insertObj.code })


            //             // pincodesNew.findOne({ slug: insertObj.slug })

            //             if (findDupPincode && findDupPincode.status == 1) {
            //                 // console.log("already found", insertObj.slug)
            //             } else {
            //                 let addObj = await insertDocument(pincodes, insertObj)
            //             }





            //         }
            //     }

            // } catch (bug) {
            //     console.log("bug fooun", bug)
            // }
            //     // }
            //     // console.log("getPincodeAPi", getPincodeAPi.data, getPincodeAPi.data.Status == 'Success')
            // } else {
            //     console.log(pincodesArray[p])
            // }



        }


        res.send('completed')



    } catch (bug) {
        console.log("bug found in add pincodes api", bug)
    }
}

const updateAvailablePinoce = async (req, res) => {
    try {
        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        // const result = {};/
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert to JSON
        const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

        // Flatten and filter all non-empty numeric values
        const pincodesDaat = data.flat()
            .filter(cell => typeof cell === 'number' && !isNaN(cell))
            .map(p => Math.floor(p)); // remove any decimal places

        // console.log(pincodes);

        await updateAllDocument(pincodes, {}, { status: 0 })

        for (let i = 0; i < pincodesDaat.length; i++) {


            await updateAllDocument(pincodes, { code: pincodesDaat[i] }, { status: 1 })
        }

        res.send('completed')
    } catch (bug) {

        res.send(bug)

    }
}


const updatethresholdcatAndSubcat = async (req, res) => {


    try {

        const path = require('path')

        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        // const result = {};/
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert to JSON
        // const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
        const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });

        data.forEach(async (row) => {
            // console.log('row', row['Model Name'])

            let modelSlug = row['Model Name'].toLowerCase().replace(/ /g, '_')

            const getModelDoc = await getOneDocument(model, { modelSlug: modelSlug })

            let thresholdCategory;
            let thresholdSubCategory = row['Display Type'];

            //    thresholdCategory: String,
            //     thresholdSubCategory: String
            if (getModelDoc.result.gadgetData.slug == 'phone') {
                if (getModelDoc.result.brandData.slug == 'apple') {
                    thresholdCategory = 'ios'
                } else {
                    thresholdCategory = 'android'
                }

            }

            await updateOneDocument(model, { _id: getModelDoc.result._id }, { thresholdCategory: thresholdCategory, thresholdSubCategory: thresholdSubCategory })

            let oneDoc = await getOneDocument(model, getModelDoc.result._id)

            await updateAllDocument(variant, { 'modelData._id': getModelDoc.result._id }, { modelData: oneDoc.result })

        })


















        // const getModelDoc = await getDocument(model, { "gadgetData.slug": "tablet" })
        // // await updateAllDocument(variant, { 'modelData._id': getModelDoc.result._id }, { modelData: getModelDoc.result })

        // if (getModelDoc.status == 1) {

        //     for (let i = 0; i < getModelDoc.result.length; i++) {



        //         let thresholdCategory;
        //         let thresholdSubCategory = 'AMOLED';

        //         //    thresholdCategory: String,
        //         //     thresholdSubCategory: String
        //         // if (getModelDoc.result.gadgetData.slug == 'phone' || getModelDoc.result.gadgetData.slug == 'tablet') {
        //         if (getModelDoc.result[i].brandData.slug == 'apple') {
        //             thresholdCategory = 'ios'
        //         } else {
        //             thresholdCategory = 'android'
        //         }

        //         await updateOneDocument(model, { _id: getModelDoc.result[i]._id }, { thresholdSubCategory: thresholdSubCategory, thresholdCategory: thresholdCategory })

        //         let oneDoc = await getOneDocument(model, getModelDoc.result[i]._id)

        //         await updateAllDocument(variant, { 'modelData._id': getModelDoc.result[i]._id }, { modelData: oneDoc.result })

        //         // }

        //     }



        //     // await updateAllDocument(variant, { 'modelData._id': getModelDoc.result._id }, { modelData: getModelDoc.result })
        // } else {
        //     console.log("model not found")
        // }




        // })
        // Flatten and filter all non-empty numeric values


        // const getModelDoc = await getDocument(model, {})


        // getModelDoc.result.forEach(async (data) => {

        //     // console.log(data)

        //     await updateAllDocument(variant, { 'modelData._id': data._id }, { modelData: data })

        // })



        res.send('data')

    } catch (bug) {
        console.log("bug ", bug)
    }


}

const insertQuestionData = async (req, res) => {





}


const updateWarrantyData = async (req, res) => {

    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    // const result = {};/
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Convert to JSON
    // const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
    const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });

    data.forEach(async (row) => {

        let modelSlug = row['Model Name'].toLowerCase().replace(/ /g, '_')

        const getModelDoc = await getOneDocument(model, { modelSlug: modelSlug })

        let hasWarranty;
        if (row['WARRENTY'] == 'YES') {
            hasWarranty = true
        } else {
            console.log(modelSlug)
            hasWarranty = false
        }
        await updateOneDocument(model, { _id: getModelDoc.result._id }, { hasWarranty: hasWarranty })

        let oneDoc = await getOneDocument(model, getModelDoc.result._id)

        await updateAllDocument(variant, { 'modelData._id': getModelDoc.result._id }, { modelData: oneDoc.result })
    })

    res.send("completed")

}

const addLaptopData = async (req, res) => {

    try {

        // const alQuest = JSON.parse(fs.readFileSync(path.join(__dirname, '../../all_questions.json'), 'utf-8'))

        const getModelDoc = await getDocument(model, { 'gadgetData.slug': 'gaming_console' })

        let thresholdCategory;
        let thresholdSubCategory = 'AMOLED';

        //    thresholdCategory: String,
        //     thresholdSubCategory: String


        for (let i = 0; i < getModelDoc.result.length; i++) {


            if (getModelDoc.result[i].gadgetData.slug == 'gaming_console') {
                if (getModelDoc.result[i].brandData.slug == 'microsoft') {
                    thresholdCategory = 'microsoft'
                } else {
                    thresholdCategory = 'orbis'
                }
                await updateOneDocument(model, { _id: getModelDoc.result[i]._id }, { thresholdCategory: thresholdCategory, thresholdSubCategory: thresholdSubCategory })

                let oneDoc = await getOneDocument(model, getModelDoc.result[i]._id)

                await updateAllDocument(variant, { 'modelData._id': getModelDoc.result[i]._id }, { modelData: oneDoc.result })
            }

        }



        const getAllLaptopes = await getDocument(questions, { "questionCategoryData.gadgetSlug": 'gaming_console' })


        for (let i = 0; i < getAllLaptopes.result.length; i++) {


            // console.log(getAllLaptopes.result[i]._id)


            let addNewData = {
                questionCategoryData: getAllLaptopes.result[i].questionCategoryData,
                title: getAllLaptopes.result[i].title,
                subTitle: getAllLaptopes.result[i].subTitle,
                slug: getAllLaptopes.result[i].slug + 'orbis',

                questionOrder: getAllLaptopes.result[i].questionOrder,
                status: getAllLaptopes.result[i].status,
                displayType: getAllLaptopes.result[i].displayType,
                selectionType: getAllLaptopes.result[i].selectionType,
                parentQuestionSlugs: getAllLaptopes.result[i].parentQuestionSlugs.map(x => x + 'orbis'),
                parentOption: getAllLaptopes.result[i].parentOption,
                hasParentDependency: getAllLaptopes.result[i].hasParentDependency,
                options: getAllLaptopes.result[i].options,

                thresholdCategory: 'orbis',
                thresholdSubCategory: 'AMOLED'
            }


            await updateOneDocument(questions, { _id: getAllLaptopes.result[i]._id }, { thresholdCategory: 'microsoft', thresholdSubCategory: 'AMOLED' })

            await insertDocument(questions, addNewData)




        }


        res.send(getModelDoc)

    } catch (bug) {
        console.log("bug", bug)
    }

}

const findMissinVariants = async (req, res) => {

    // try {


    const getModelData = await getDocument(model, { 'gadgetData.slug': 'smartwatch' })
    let todat = 0
    let linkData = []
    for (let i = 0; i < getModelData.result.length; i++) {


        let modelSlug = getModelData.result[i].modelSlug.replace(/_/g, '-').replace(/[()+]/g, '')
        // console.log(getModelData.result[i].modelSlug)
        // if (i == 990 || i == 1092 || i == 1094 || i == 1096 || i == 1098 || i == 1100 || i == 1102 || i == 1104 || i == 1106 || i == 1120 || i == 1121 || i == 1122 || i == 1123 || i == 1125 || i == 1126 || i == 1127) {
        //     console.log("------------", i)
        //     console.log(`https://www.dofy.in/_next/data/78ly2wBZh_aMXRoH6EohB/in-en/india/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json`)
        // } else {


        try {

            // let

            let linkObj = {}
            let responseLink = await axios.get(`https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json?ln=in-en&location=a.e-college&device=sell-old-${getModelData.result[i].gadgetData.slug}&brandId=${getModelData.result[i].brandData.slug}&modelId=${modelSlug}`)
            if (responseLink.status == 200) {
                if (responseLink.data.pageProps.selectVariant.length == 0) {
                    let linksss = `https://www.dofy.in/_next/data/elj25NJ7dqrXGYgJpgNQF/in-en/a.e-college/sell-old-${getModelData.result[i].gadgetData.slug}/${getModelData.result[i].brandData.slug}/${modelSlug}.json?ln=in-en&location=a.e-college&device=sell-old-${getModelData.result[i].gadgetData.slug}&brandId=${getModelData.result[i].brandData.slug}&modelId=${modelSlug}`
                    // console.log("responseLink", todat += 1)
                    // todat = todat + 1

                    linkObj.modelSlug = getModelData.result[i].modelSlug
                    linkObj.linksss = linksss
                    linkObj.modelName = getModelData.result[i].modelName

                    linkData.push(linkObj)

                    // console.log("responseLink", i)
                }
            }


            // res.send(linkData)
        } catch (bug) {
            console.log("bug found in findMissinVariants ", bug)
        }


    }

    console.log(linkData.length)
    res.send(linkData)
}

const addVariatDataManually = async (req, res) => {

    try {

        let { linkData } = req.body


        console.log("linkData", linkData)



        for (let lin = 0; lin < linkData.length; lin++) {

            try {
                let responseLink = await axios.get(linkData[lin].linksss)


                if (responseLink.data.pageProps.selectVariant.length == 0) {
                    console.log(linkData[lin].modelSlug)
                } else {
                    await deleteDocument(variant, { "modelData.modelSlug": linkData[lin].modelSlug })

                    for (let j = 0; j < responseLink.data.pageProps.selectVariant.length; j++) {

                        let variantSlug = (responseLink.data.pageProps.selectVariant[j].SeriesModelName + responseLink.data.pageProps.selectVariant[j].Name).toLowerCase().replace(/ /g, '_')

                        const getOneModel = await getOneDocument(model, { modelSlug: linkData[lin].modelSlug })
                        // console.log(getOneModel.result)
                        // console.log(getOneModel.result)
                        let variantAdd = {
                            modelData: getOneModel.result,
                            seriesModelName: responseLink.data.pageProps.selectVariant[j].SeriesModelName,
                            name: responseLink.data.pageProps.selectVariant[j].Name,
                            variantSlug: variantSlug,
                            maxValue: responseLink.data.pageProps.selectVariant[j].MaximumValue,
                            minValue: responseLink.data.pageProps.selectVariant[j].MinimumValue ? responseLink.data.pageProps.selectVariant[j].MinimumValue : 0

                        }

                        let addModelData = await insertDocument(variant, variantAdd)
                    }
                }
            } catch (bug) {
                console.log("bug foung", bug)
            }

        }
        // let responseLink = await axios.get(linkData)

        // console.log(responseLink.data.pageProps.selectVariant)

        // await deleteDocument(variant, { "modelData.modelSlug": modelSlug })

        // for (let j = 0; j < responseLink.data.pageProps.selectVariant.length; j++) {

        //     let variantSlug = (responseLink.data.pageProps.selectVariant[j].SeriesModelName + responseLink.data.pageProps.selectVariant[j].Name).toLowerCase().replace(/ /g, '_')

        //     const getOneModel = await getOneDocument(model, { modelSlug: modelSlug })
        //     console.log(getOneModel.result)
        //     // console.log(getOneModel.result)
        //     let variantAdd = {
        //         modelData: getOneModel.result,
        //         seriesModelName: responseLink.data.pageProps.selectVariant[j].SeriesModelName,
        //         name: responseLink.data.pageProps.selectVariant[j].Name,
        //         variantSlug: variantSlug,
        //         maxValue: responseLink.data.pageProps.selectVariant[j].MaximumValue,
        //         minValue: responseLink.data.pageProps.selectVariant[j].MinimumValue ? responseLink.data.pageProps.selectVariant[j].MinimumValue : 0

        //     }

        //     let addModelData = await insertDocument(variant, variantAdd)
        // }

        res.send('completed ')
    } catch (bug) {
        console.log("bug found in add variant manually", bug)
    }

}
// variant add
// const addVariatDataManually = async (req, res) => {
//     try {
//         let { modelSlug, variants } = req.body;

//         if (!modelSlug || !variants || !Array.isArray(variants)) {
//             return res.status(400).send({
//                 status: 0,
//                 message: "modelSlug and variants array are required"
//             });
//         }


//         const getOneModel = await getOneDocument(model, { modelSlug });
//         if (!getOneModel || getOneModel.status !== 1) {
//             return res.status(404).send({
//                 status: 0,
//                 message: "Model not found"
//             });
//         }


//         await deleteDocument(variant, { "modelData.modelSlug": modelSlug });


//         for (let v of variants) {
//             let variantSlug = (v.seriesModelName + v.name).toLowerCase().replace(/ /g, "_");

//             let variantAdd = {
//                 modelData: getOneModel.result,
//                 seriesModelName: v.seriesModelName,
//                 name: v.name,
//                 variantSlug: variantSlug,
//                 maxValue: v.maxValue,
//                 minValue: v.minValue ? v.minValue : 0
//             };

//             await insertDocument(variant, variantAdd);
//         }

//         return res.send({
//             status: 1,
//             message: "Variants added successfully"
//         });

//     } catch (bug) {
//         console.error("Error found in add variant manually", bug);
//         res.status(500).send({
//             status: 0,
//             message: "Something went wrong",
//             error: bug
//         });
//     }
// };


const updateMinMaxValue = async (req, res) => {
    let bugData;
    try {

        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        // const result = {};/
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert to JSON
        // const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
        const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });

        // data.forEach(async (row, i) => {


        //     let variantSlug = row['series Model Name '].trim().toLowerCase().replace(/ /g, '_')
        //     console.log("row", variantSlug)
        //     const getVariantData = await getOneDocument(variant, { variantSlug: variantSlug })

        //     console.log(data.length, getVariantData.status, i)

        // })

        let missedCount = 0
        // for (let i = 0; i < data.length; i++) {

        //     // let variantSlug = data[i]['series Model Name '].trim().toLowerCase().replace(/ /g, '_')
        //     const getVariantData = await getOneDocument(variant, { seriesModelName: data[i]['series Model Name '].trim(), name: data[i]['Variant'] })

        //     if (getVariantData.status == 1) {

        //         // console.log(getVariantData.result.name)


        //         if (data[i]['Gadget Name'] == 'Phone') {
        //             // console.log("row", i, getVariantData.status, data[i]['Minimum Value'], data[i]['Maximum Value'])

        //             // console.log("getVariantData.result.modelData.thresholdCategory", getVariantData.status, data[i]['series Model Name '])


        //             const questionsData = await getOneDocument(questions, { "questionCategoryData.gadgetSlug": "phone", title: 'Age of the device', thresholdCategory: getVariantData.result.modelData.thresholdCategory, thresholdSubCategory: getVariantData.result.modelData.thresholdSubCategory })

        //             if (questionsData && questionsData.status == 1) {


        //                 let maxValue = Math.max(...questionsData.result.options.map(x => x.score))

        //                 // console.log("maxValue", maxValue)
        //                 let maximumValue;
        //                 if (maxValue == 23) {
        //                     maximumValue = Math.round((data[i]['Maximum Value'] / 0.77) / 10) * 10
        //                 }
        //                 if (maxValue == 21) {
        //                     maximumValue = Math.round((data[i]['Maximum Value'] / 0.79) / 10) * 10
        //                 }
        //                 // console.log(maximumValue)
        //                 await updateOneDocument(variant, { seriesModelName: data[i]['series Model Name '].trim(), name: data[i]['Variant'] }, { maxValue: maximumValue, minValue: data[i]['Minimum Value'] })

        //             }





        //             // console.log(getVariantData.result.modelData.thresholdCategory, getVariantData.result.modelData.thresholdSubCategory, questionsData.result.options[3].score)


        //             // if (getVariantData.status == 1) {

        //             //     // await updateOneDocument(variant, { seriesModelName: data[i]['series Model Name '].trim() }, { minValue: data[i]['Minimum Value'], maxValue: data[i]['Maximum Value'] })
        //             // } else {

        //             // }


        //         }
        //     } else {
        //         // missedCount += 1
        //         // console.log(missedCount)
        //         // console.log("data[i]['series Model Name ']", data[i]['series Model Name '])
        //     }
        //     // console.log(data.length, getVariantData.status, i)
        //     // 23 => 77
        // }
        // res.send('completed', missedCount)



        for (let i = 0; i < data.length; i++) {

            // const getVariantData = await getOneDocument(variant, { _id: new mongoose.Types.ObjectId(data[i]['_id']) })

            // console.log(getVariantData.status, data[i]['Minimum Value'], data[i]['Maximum Value'])

            await updateOneDocument(variant, { _id: new mongoose.Types.ObjectId(data[i]['_id']) }, { minValue: data[i]['Minimum Value'], maxValue: data[i]['Maximum Value'] })


        }

        res.send('completed')

    } catch (bug) {
        // res.send('bug from updateMinMaxValue', bugData)
        // console.log("bug from updateMinMaxValue", bug)
    }

}
const updateNewData = async (req, res) => {
    let bugData;
    try {

        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        // const result = {};/
        const sheetName = '07-10-2025'
        // workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert to JSON
        // const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });
        const data = xlsx.utils.sheet_to_json(sheet, { defval: "" });

        console.log(filePath, 'paththth')
        console.log(data, 'dataa11222')


        for (let i = 0; i < data.length; i++) {

            // console.log(data[i])

            let brandSlug = data[i]['Brand Name'].trim().toLowerCase().replace(/ /g, '_')

            const getBrandData = await getOneDocument(brands, { slug: brandSlug })

            let gadgetSlug = data[i]['Gadget Name'].trim().toLowerCase().replace(/ /g, '_')
            const gadgetData = await getOneDocument(gadgets, { slug: gadgetSlug })

            let seriesMatchLog = data[i]['Series Name'].trim().toLowerCase().replace(/ /g, '_')


            const seriesData = await getOneDocument(series, { seriesSlug: seriesMatchLog })

            let modelMatchSlug = data[i]['Model Name'].trim().toLowerCase().replace(/ /g, '_')


            const modelData = await getOneDocument(model, { modelSlug: modelMatchSlug })

            console.log(modelMatchSlug)


            if (modelData && modelData.status == 1) {


                let addVariantObj = {
                    modelData: modelData.result,
                    seriesModelName: data[i]['Model Name'].trim() + " " + "(" + data[i]['Variant'].trim() + ")",
                    name: data[i]['Variant'].trim(),
                    maxValue: parseInt(data[i]['Maximum Price']),
                    minValue: parseInt(data[i]['Minimum Price']),
                    variantSlug: data[i]['Model Name'].trim().toLowerCase().replace(/ /g, '_') + "_" + data[i]['Variant'].trim().toLowerCase().replace(/ /g, '_'),
                    'isActive': true,
                    code: 'newly added through query 07-10-2025'

                }


                let addVariant = await insertDocument(variant, addVariantObj)

            } else {

                let addModels = {
                    modelName: data[i]['Model Name'].trim(),

                    modelSlug: modelMatchSlug,

                    modelImage: 'model/' + modelMatchSlug + '.png',
                    gadgetData: gadgetData.result,
                    brandData: getBrandData.result,
                    code: 'newly added through query 07-10-2025',
                    seriesData: seriesData.result,
                    thresholdCategory: 'android',
                    thresholdSubCategory: 'AMOLED',
                    hasWarranty: true
                }


                const insertModels = await insertDocument(model, addModels)

                const getMD = await getOneDocument(model, { modelSlug: addModels.modelSlug })


                let addVariantObj = {
                    modelData: getMD.result,
                    seriesModelName: data[i]['Model Name'].trim() + " " + "(" + data[i]['Variant'].trim() + ")",
                    name: data[i]['Variant'].trim(),
                    maxValue: parseInt(data[i]['Maximum Price']),
                    minValue: parseInt(data[i]['Minimum Price']),
                    variantSlug: data[i]['Model Name'].trim().toLowerCase().replace(/ /g, '_') + "_" + data[i]['Variant'].trim().toLowerCase().replace(/ /g, '_'),
                    'isActive': true,
                    code: 'newly added through query 07-10-2025'

                }


                let addVariant = await insertDocument(variant, addVariantObj)

            }








            console.log(modelData.status)







        }




        res.send('completed')
    } catch (bug) {
        // res.send('bug from updateMinMaxValue', bugData)
        // console.log("bug from updateMinMaxValue", bug)
    }

}


module.exports = {
    addVariatDataManually,
    findMissinVariants,
    updateAvailablePinoce,
    addPicodes,
    addVariant,
    addAllData,
    addSeriesModelQuery,
    addUpdateQuestionCategories,
    editQuestionCategories,
    deleteQuestionCategories,
    addUpateQuestions,
    addQuestionsFile,
    updateNewData,
    updatethresholdcatAndSubcat,
    updateWarrantyData,
    updateMinMaxValue,
    addPincodes,
    addQuestionsData,
    addLaptopData,
    insertQuestionData,
    addaddImagesQuestions
}
