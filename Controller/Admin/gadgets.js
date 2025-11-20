
const gadgets = require('../../Schema/gadgets.schema')

const { insertDocument, getOneDocument, getAggregation, updateOneDocument } = require('../../Model/dbQuery')
const brands = require('../../Schema/brands.schema')
const state = require('../../Schema/state.schema')
const mongoose = require('mongoose')

const addGadgets = async (req, res) => {
    let data = {}
    try {


        // console.log("req.files", req.processedImages)

        const existingGadget = await getOneDocument(gadgets, {
            gadgetName: { $regex: `^${gadgetName}$`, $options: 'i' }
        });

        if (existingGadget && existingGadget.status == 1 && existingGadget.result) {
            return res.send({
                status: 0,
                message: "Gadget name already exists. Please use a different name."
            });
        }
        let slug = req.body.gadgetName.trim().toLowerCase().replace(/ /g, "_")


        let insertData = {
            gadgetName: req.body.gadgetName,
            gadgetImage: req.processedImages[0].webp,
            slug: slug,

        }
        insertData.brands = []


        let brandsParse = JSON.parse(req.body.brands)

        // console.log(brands)
        for (let i = 0; i < brands.length; i++) {

            let brandData = await getOneDocument(brands, { _id: brandsParse[i] })

            if (brandData && brandData.status == 1) {

                insertData.brands.push(brandData.result)
            }
        }

        const addGadgets = await insertDocument(gadgets, insertData)

        if (addGadgets && addGadgets.status == 1) {

            data.status = 1
            data.message = "Gadgets added successfully"
            data.result = addGadgets.result

            res.send(data)

        } else {
            data.status = 0
            data.message = "something went wrong"

            res.send(data)
        }

    } catch (bug) {
        data.status = 0
        data.message = "something went wrong"
        data.error = bug

        console.error("bug found in add gadgets", bug)
        res.send(data)
    }
}

const editGadget = async (req, res) => {
    let data = {};
    try {
        const gadgetId = req.body.id;

        if (!gadgetId) {
            return res.send({ status: 0, message: "Gadget ID is required" });
        }

        let updateData = {
            gadgetName: req.body.gadgetName,
            slug: req.body.gadgetName.trim().toLowerCase().replace(/ /g, "_"),
        };


        if (req.processedImages && req.processedImages.length > 0) {
            updateData.gadgetImage = req.processedImages[0].webp;
        }

        const brandIds = JSON.parse(req.body.brands || "[]");

        if (Array.isArray(brandIds) && brandIds.length > 0) {
            updateData.brands = brandIds.map(id => new mongoose.Types.ObjectId(id));
        }

        const updatedGadget = await updateOneDocument(gadgets, { _id: gadgetId }, updateData);

        if (updatedGadget?.status == 1) {
            data.status = 1;
            data.message = "Gadget updated successfully";
            data.result = updatedGadget.result;
        } else {
            data.status = 0;
            data.message = "Failed to update gadget";
        }

        res.send(data);
    } catch (error) {
        console.error("Error updating gadget:", error);
        res.send({ status: 0, message: "Something went wrong", error });
    }
};

const getOneGadget = async (req, res) => {
    let data = {};
    try {
        const { _id } = req.body;

        if (!_id) {
            return res.send({
                status: 0,
                message: "Gadget ID is required",
                result: null
            });
        }


        const getGadget = await getOneDocument(gadgets, { _id: new mongoose.Types.ObjectId(_id) });

        if (getGadget && getGadget.status === 1 && getGadget.result) {
            const gadgetData = getGadget.result;


            data.status = 1;
            data.message = "Gadget fetched successfully";
            data.result = {
                _id: gadgetData._id,
                gadgetName: gadgetData.gadgetName,
                gadgetImage: gadgetData.gadgetImage,
                slug: gadgetData.slug,
                brands: gadgetData.brands || [],
                createdAt: gadgetData.createdAt,
                updatedAt: gadgetData.updatedAt
            };
        } else {
            data.status = 0;
            data.message = "Gadget not found";
            data.result = null;
        }

        res.send(data);
    } catch (error) {
        console.error("Error fetching gadget:", error);
        res.send({
            status: 0,
            message: "Something went wrong while fetching gadget",
            error
        });
    }
};


const gadgetList = async (req, res) => {
    let data = {}
    try {


        const { search = '' } = req.body


        let gadgetListQuery = [
            {
                $match: {}
            },
            {
                $sort: { gadgetName: 1 }
            }
        ]


        const getGadgetAggregation = await getAggregation(gadgets, gadgetListQuery)

        if (getGadgetAggregation && getGadgetAggregation.status == 1) {

            data.status = 1
            data.message = "gadgetList retrived"
            data.result = getGadgetAggregation.result

            res.send(data)

        } else {

            data.status = 0
            data.message = "gadgetList not retrived"
            data.result = []

            res.send(data)
        }


    } catch (bug) {
        console.log("bug found in gadget List", bug)
        data.status = 0
        data.message = "something went wrong"
        // data.error = []

        res.send(data)
    }

}

const progadgetList = async (req, res) => {
    let data = {};
    try {
        const { search = '', skip = 0, limit = 10 } = req.body;


        let matchCondition = {};
        if (search && search.trim() != '') {
            matchCondition.gadgetName = { $regex: search.trim(), $options: 'i' };
        }

        let gadgetListQuery = [
            { $match: matchCondition },
            { $sort: { gadgetName: 1 } },
            { $skip: Number(skip) },
            { $limit: Number(limit) }
        ];

        const getGadgetAggregation = await getAggregation(gadgets, gadgetListQuery);

        if (getGadgetAggregation && getGadgetAggregation.status === 1) {
            data.status = 1;
            data.message = "Gadget list retrieved successfully";
            data.result = getGadgetAggregation.result;
            res.send(data);
        } else {
            data.status = 0;
            data.message = "Gadget list not retrieved";
            data.result = [];
            res.send(data);
        }

    } catch (bug) {
        console.log("Bug found in gadget list:", bug);
        data.status = 0;
        data.message = "Something went wrong";
        res.send(data);
    }
};



const cityList = async (req, res) => {
    let data = {
        status: 0,
    };
    try {
        const { search, skip = 0, limit = 50 } = req.body;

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

module.exports = {
    addGadgets,
    editGadget,
    getOneGadget,
    gadgetList,
    cityList,
    progadgetList
}