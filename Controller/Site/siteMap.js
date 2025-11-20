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




 const generateSitemap = async (req, res) => {
  try {
    const baseUrl = 'https://www.cashipe.com'; // change to your actual domain

    const urls = [];

    // Static Pages
    const staticUrls = [
      '',
      '/gadgets',
      '/cart',
      '/login',
      '/privacy_policy',
      '/terms_condition',
      '/about-us',
      '/faq',
    ];

    staticUrls.forEach(path => {
      urls.push(`<url><loc>${baseUrl}${path}</loc></url>`);
    });

    // Dynamic: Gadgets
    const gadgetsList = await getDocument(gadgets, { status: 1 });    
    for (const gadget of gadgetsList.result) {
      if (gadget.slug) {
        urls.push(`<url><loc>${baseUrl}/brands/brandslist/${gadget.slug}</loc></url>`);

        // Dynamic: Brands inside gadget
        const brandList = await getDocument(brands, { _id: { $in: gadget.brands || [] } });
        for (const brand of brandList.result) {
          if (brand.slug) {
            urls.push(`<url><loc>${baseUrl}/brands/model/${gadget.slug}/${brand.slug}</loc></url>`);

            // Models of this brand
            const modelList = await getDocument(model, { "brandData._id": brand._id });
            console.log(modelList);
            
            for (const mod of modelList.result) {
              if (mod.modelSlug) {
                urls.push(`<url><loc>${baseUrl}/brands/variant/${mod.modelSlug}</loc></url>`);
              }
            }
          }
        }
      }
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset 
   xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
   ${urls.join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap.');
  }
};

module.exports = {
 generateSitemap
}