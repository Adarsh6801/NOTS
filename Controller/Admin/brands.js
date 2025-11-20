
const { getOneDocument, insertDocument, getAggregation } = require('../../Model/dbQuery')
const gadgets = require('../../Schema/gadgets.schema')
const brands = require('../../Schema/brands.schema')
const { default: mongoose } = require('mongoose')


const addBrands = async (req, res) => {
    let data = {
        status: 0
    }
    try {


        // const getgadgetData = await getOneDocument(gadgets, { _id: req.body.gadgetId })


        // if (getgadgetData && getgadgetData.status == 1) {


        // console.log(req.processedImages)

        let slug = req.body.brandName.trim().toLowerCase().replace(/ /g, '_')
        let insertData = {
            brandName: req.body.brandName,
            slug: slug,
            brandImage: req.processedImages[0].webp,

        }


        const addBrands = await insertDocument(brands, insertData)

        if (addBrands && addBrands.status == 1) {
            data.status = 1,
                data.message = "Brand added sucessfully",
                data.result = addBrands.result
            res.send(data)
        } else {
            data.message = "something went wrong"
            res.send(data)
        }



        // } else {

        //     data.message = "No gadgets found"

        //     res.send(data)

        // }

        // res.send(getgagetData)

    } catch (bug) {
        data.message = "No gadgets found"
        data.error = bug

        res.send(data)
        console.error("bug found in add brands", bug)
    }
}


const brandList = async (req, res) => {
    let data = {}
    try {
        const { selectedGadget } = req.body

        const getGadget = await getOneDocument(gadgets, { _id: new mongoose.Types.ObjectId(selectedGadget) })

        if (getGadget && getGadget.status == 1) {


            let brandPipeLine = [
                {
                    $match: {
                        _id: { $in: getGadget.result.brands }
                    }
                },
                {
                    $sort: {
                        brandName: 1
                    }
                }

            ]

            const getBrands = await getAggregation(brands, brandPipeLine)

            if (getBrands && getBrands.status == 1) {

                data.message = "Brand found successfully"
                data.status = 1
                data.result = getBrands.result
                res.send(data)
            } else {
                data.status = 0
                data.message = "brands not found"

                res.send(data)
            }



        } else {
            data.status = 0
            data.message = "Gadget Not found"

            res.send(data)
        }


    } catch (bug) {
        console.log(bug)
        data.status = 0
        data.message = "something went wrong"

        res.send(data)
    }

}

const probrandList = async (req, res) => {
    let data = {};
    try {
        const { search = '', skip, limit } = req.body;


        let matchCondition = {};
        if (search && search.trim() !== '') {
            matchCondition.brandName = { $regex: search.trim(), $options: 'i' };
        }


        let brandListQuery = [
            { $match: matchCondition },
            { $sort: { brandName: 1 } }
        ];


        if (skip != undefined && limit != undefined && !isNaN(skip) && !isNaN(limit)) {
            brandListQuery.push({ $skip: Number(skip) });
            brandListQuery.push({ $limit: Number(limit) });
        }
        const getBrandAggregation = await getAggregation(brands, brandListQuery);

        if (getBrandAggregation && getBrandAggregation.status == 1) {
            data.status = 1;
            data.message = "Brand list retrieved successfully";
            data.result = getBrandAggregation.result;
            res.send(data);
        } else {
            data.status = 0;
            data.message = "Brand list not retrieved";
            data.result = [];
            res.send(data);
        }
    } catch (bug) {
        console.log("Bug found in brand list:", bug);
        data.status = 0;
        data.message = "Something went wrong";
        res.send(data);
    }
};



module.exports = {
    addBrands,
    brandList,
    probrandList
}