const { modelImage } = require("../../Config/configServer")
const { getOneDocument, insertDocument } = require("../../Model/dbQuery")
const brands = require("../../Schema/brands.schema")
const gadgets = require("../../Schema/gadgets.schema")
const model = require("../../Schema/model.schema")
const series = require("../../Schema/series.schema")



const addmodel = async (req, res) => {

    let data = {
        status: 0
    }
    try {

        const { modelName, gadgetId, brandId, seriesId, category, subcategory, hasVariant, variant } = req.body
        let modelSlug = modelName.trim().toLowerCase().replace(/ /g, '_')

        // let a = JSON.parse(variant)

        // [
        //     {
        //         "varinatName": "Ram",
        //         "variantType": "256",
        //         "minvalue": 240,
        //         "maxValue": 5000
        //     }
        // // ]
        // console.log(JSON.parse(variant))
        // return
        let modelInsertData = {
            modelName,
            modelSlug,
            gadgetId,
            brandId,
            seriesId,
            thresholdCategory: category,
            thresholdSubCategory: subcategory,
            hasVariant,


            // variant: JSON.parse(variant),
            // modelImage: req.processedImages[0].webp,
        }

        let gadgetData = await getOneDocument(gadgets, { _id: gadgetId })
        if (gadgetData && gadgetData.status == 1) {
            modelInsertData.gadgetData = gadgetData.result

        } else {

            data.message = "gadget not found"

            res.send(data)

            return

        }
        let brandData = await getOneDocument(brands, { _id: brandId })


        if (brandData && brandData.status == 1) {
            modelInsertData.brandData = brandData.result


        } else {
            data.message = "brand not found"

            res.send(data)

            return
        }

        let seriesData = await getOneDocument(series, { _id: seriesId })

        if (seriesData && seriesData.status == 1) {
            modelInsertData.seriesData = seriesData.result


        } else {
            data.message = "series not found"

            res.send(data)

            return
        }




        const addmodel = await insertDocument(model, modelInsertData)


        if (addmodel && addmodel.status == 1) {

            data.message = "model added successfully"
            data.result = addmodel.result


            res.send(data)

        } else {
            data.message = "something went wrong"


            res.send(data)
        }




    } catch (bug) {
        console.error("error found in big", bug)
    }

}



module.exports = { addmodel }