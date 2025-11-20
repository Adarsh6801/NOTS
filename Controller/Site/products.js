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




const gadgetList = async (req, res) => {
  const { skip, limit } = req.body;

  let data = {
    status: 0,
  };

  try {
    let condition = {};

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


// const brandList = async (req, res) => {
//     let data = {
//         status: 0,
//     };

//     try {
//         const { slug, search, skip, limit } = req.body;


//         let condition = {};
//          let gadget
//         if(slug){
//              gadget = await getOneDocument(gadgets, { slug: slug});
//         }
//          let brandId  = gadget.result.brands

//         console.log(gadget);

//         // console.log(brandId.map(id => new mongoose.Types.ObjectId(id._id)))

//         condition["$and"] = [];

//         if (brandId && brandId.length > 0) {
//             condition["$and"].push({
//                 _id: { $in: brandId.map((id) => new mongoose.Types.ObjectId(id)) },
//             });
//         }

//         if (search && search != "") {
//             condition["$and"].push({
//                 brandName: { $regex: search, $options: "i" },
//             });
//         }
//         // if (search && search != '') {

//         //     condition['$and'].push({

//         //         gadgetId: new mongoose.Types.ObjectId(gadgetId)
//         //     })
//         // }

//         if (brandId.length == 0 && !search) {
//             delete condition["$and"];
//         }

//         let brandPipeline = [
//             {
//                 $match: condition,
//             },
//             {
//                 $skip: skip,
//             },
//             {
//                 $limit: limit,
//             },
//         ];

//         const brandlist = await getAggregation(brands, brandPipeline);

//         if (brandlist && brandlist.status == 1) {
//             data.message = "Data retrived successfully";
//             data.status = 1;
//             data.result = brandlist.result;

//             res.send(data);
//         } else {
//             data.message = "No brands found";
//             data.result = [];

//             res.send(data);
//         }
//     } catch (bug) {
//         console.log("bug found in brand list api", bug);
//         data.message = "something went wrong";
//         data.result = [];

//         res.send(data);
//     }
// };

const brandList = async (req, res) => {
  let data = {
    status: 0,
  };

  try {
    const { slug, search, skip = 0, limit = 10 } = req.body;

    let condition = {};
    condition["$and"] = [];

    let brandId = [];

    // Only try to get brandIds if slug is provided and not empty
    if (slug && slug.trim() !== "") {
      const gadget = await getOneDocument(gadgets, { slug: slug });

      if (gadget.status === 1 && gadget.result && gadget.result.brands?.length > 0) {
        brandId = gadget.result.brands;
        condition["$and"].push({
          _id: { $in: brandId.map((id) => new mongoose.Types.ObjectId(id)) },
        });
      }
    }

    if (search && search.trim() !== "") {
      condition["$and"].push({
        brandName: { $regex: search, $options: "i" },
      });
    }

    // If no filters applied, remove $and to match all brands
    if (condition["$and"].length === 0) {
      delete condition["$and"];
    }

    const brandPipeline = [
      {
        $match: condition,
      },
      {
        $skip: parseInt(skip),
      },
      {
        $limit: parseInt(limit),
      },
    ];

    const brandlist = await getAggregation(brands, brandPipeline);

    if (brandlist?.status === 1) {
      data.message = "Data retrieved successfully";
      data.status = 1;
      data.result = brandlist.result;
    } else {
      data.message = "No brands found";
      data.result = [];
    }

    res.send(data);
  } catch (bug) {
    console.log("bug found in brand list api", bug);
    data.message = "Something went wrong";
    data.result = [];
    res.send(data);
  }
};

// const seriesList = async (req, res) => {
//     let data = {
//         status: 0,
//     };

//     try {
//         const { gadgetId, brandId, gadgetSlug, brandSlug, skip = 0, limit = 10, search, seriesName = '' } = req.body;


//         // let condition = {
//         //     // $or: [
//         //     //     { 'brandData._id': new mongoose.Types.ObjectId(brandId), 'gadgetData._id': new mongoose.Types.ObjectId(gadgetId) }
//         //     //     , { 'brandData.brandSlug': brandSlug, 'gadgetData.slug': gadgetSlug }]

//         // }

//         let condition = {
//             "gadgetData.slug": gadgetSlug,
//             "brandData.slug": brandSlug,
//         };
//         if (search && search != '') {

//             condition['$or'] = [
//                 { modelName: { $regex: search, $options: 'i' } },
//                 // { modelName: { $regex: search, $options: 'i' } },
//                 // { 'seriesData.seriesName': { $regex: search, $options: 'i' } }
//             ]
//             // condition['modelName'] = { $regex: search, $options: 'i' }
//         }

//         if (seriesName && seriesName != '') {

//             const cleaned = seriesName.replace(/Series/gi, '').replace(/\s+/g, '');

//             console.log("searchSearies   --", cleaned)
//             condition['$or'] = [
//                 { modelName: { $regex: cleaned, $options: 'i' } },
//                 // { modelName: { $regex: search, $options: 'i' } },
//                 // { 'seriesData.seriesName': { $regex: search, $options: 'i' } }
//             ]
//         }

//         let seriesAndModelPipeLine = [
//             {
//                 $match: condition,
//             },

//             {
//                 $skip: skip,
//             },
//             {
//                 $limit: limit,
//             },
//             {
//                 $sort: { createdAt: -1 },
//             },
//             // {
//             //     $project:{

//             //     }
//             // }
//         ];

//         let seriesCond = {
//             "gadgetData.slug": gadgetSlug,
//             "brandData.slug": brandSlug,
//         }
//         let seriesPipeLine = [
//             {
//                 $match: seriesCond,
//             },

//             {
//                 $skip: skip,
//             },
//             {
//                 $limit: limit,
//             },
//             {
//                 $sort: { createdAt: -1 },
//             },
//         ]

//         const getSeriesDAta = await getAggregation(series, seriesPipeLine)

//         const seriesAndModel = await getAggregation(model, seriesAndModelPipeLine);

//         if (seriesAndModel && seriesAndModel.status == 1) {
//             data.status = 1;
//             data.message = "series and model retrived successfully";
//             data.result = seriesAndModel.result;
//             data.series = getSeriesDAta.result

//             res.send(data);
//         } else {
//             data.message = "series and model not found";
//             data.result = [];

//             res.send(data);
//         }
//     } catch (bug) {
//         data.message = "something went wrong";
//         data.result = [];

//         res.send(data);
//         console.log("bug found in series and model api", bug);
//     }
// };


const seriesList = async (req, res) => {
  let data = { status: 0 };

  try {
    const {
      gadgetId,
      brandId,
      gadgetSlug,
      brandSlug,
      skip = 0,
      limit = 10,
      search,
      seriesName = '',
    } = req.body;

    // Build match condition dynamically
    let condition = {};
    if (gadgetSlug && gadgetSlug.trim() !== '') {
      condition["gadgetData.slug"] = gadgetSlug;
    }
    if (brandSlug && brandSlug.trim() !== '') {
      condition["brandData.slug"] = brandSlug;
    }

    // Search condition
    if (search && search.trim() !== '') {
      condition['$or'] = [
        { modelName: { $regex: search, $options: 'i' } },
        // Uncomment if needed:
        { 'seriesData.seriesName': { $regex: search, $options: 'i' } }
      ];
    }

    // Cleaned series name search
    if (seriesName && seriesName.trim() !== '') {
      const cleaned = seriesName.trim();
      console.log("asda", cleaned);
      condition['$and'] = [
        // { modelName: { $regex: cleaned, $options: 'i' } },
        { 'seriesData.seriesName': { $regex: cleaned, $options: 'i' } }
        // Add more fields to search if necessary
      ];
    }

    let seriesAndModelPipeLine = [
      { $match: condition },
      // { $sort: { createdAt: -1 } },
      { $sort: { modelName: 1 } },
      { $skip: parseInt(skip) },
      { $limit: parseInt(limit) }
    ];

    // Series-only pipeline — same logic as above
    let seriesCond = {};
    if (gadgetSlug && gadgetSlug.trim() !== '') {
      seriesCond["gadgetData.slug"] = gadgetSlug;
    }
    if (brandSlug && brandSlug.trim() !== '') {
      seriesCond["brandData.slug"] = brandSlug;
    }

    let seriesPipeLine = [
      { $match: seriesCond },
      // { $sort: { createdAt: -1 } },
      { $sort: { seriesName: 1 } },
      { $skip: parseInt(skip) },
      { $limit: parseInt(limit) }
    ];

    const getSeriesData = await getAggregation(series, seriesPipeLine);
    const seriesAndModel = await getAggregation(model, seriesAndModelPipeLine);

    if (seriesAndModel?.status === 1) {
      data.status = 1;
      data.message = "Series and model retrieved successfully";
      data.result = seriesAndModel.result;
      data.series = getSeriesData?.result || [];
    } else {
      data.message = "Series and model not found";
      data.result = [];
      data.series = getSeriesData?.result || [];
    }

    res.send(data);
  } catch (bug) {
    console.log("bug found in series and model API", bug);
    data.message = "Something went wrong";
    data.result = [];
    res.send(data);
  }
};


const searchModels = async (req, res) => {
  let data = { status: 0 };

  try {
    const {
      gadgetSlug = '',
      brandSlug = '',
      search = '',
      skip = 0,
      limit = 10
    } = req.body;

    // Build dynamic match condition
    let condition = { modelStatus: 1 }; // Only active models

    if (gadgetSlug.trim() !== '') {
      condition["gadgetData.slug"] = gadgetSlug.trim();
    }

    if (brandSlug.trim() !== '') {
      condition["brandData.slug"] = brandSlug.trim();
    }

    if (search.trim() !== '') {
      const cleanedSearch = search.trim();
      condition["modelName"] = { $regex: cleanedSearch, $options: 'i' };
    }

    const pipeline = [
      { $match: condition },
      // { $sort: { modelName: 1 } },
      { $sort: { createdAt: -1 } },
      { $skip: parseInt(skip) },
      { $limit: parseInt(limit) },
      {
        $project: {
          modelName: 1,
          modelSlug: 1,
          modelImage: 1,
          brandData: 1,
          gadgetData: 1,
          seriesData: 1,
          hasWarranty: 1,
          thresholdCategory: 1,
          thresholdSubCategory: 1
        }
      }
    ];

    const modelsResult = await getAggregation(model, pipeline);

    if (modelsResult?.status === 1 && modelsResult.result.length > 0) {
      data.status = 1;
      data.message = "Models retrieved successfully";
      data.result = modelsResult.result;
    } else {
      data.message = "No models found";
      data.result = [];
    }

    res.send(data);

  } catch (error) {
    console.log("Error in searchModels API:", error);
    data.message = "Something went wrong";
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

module.exports = {
  gadgetList,
  brandList,
  seriesList,
  variantList,
  searchModels
}