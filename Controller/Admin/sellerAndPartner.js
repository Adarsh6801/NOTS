






// name ,mob,nu

const { insertDocument, updateOneDocument, getAggregation, Count, getDocument, getOneDocument } = require("../../Model/dbQuery")
const becomeRider = require("../../Schema/becomerider.schema")
const { countDocuments } = require("../../Schema/gadgets.schema")
const partnerForms = require("../../Schema/partner.schema")
const settingschema = require('../../Schema/settings.schema')



const addUpdateBecomePartner = async (req, res) => {
    let data = {}
    try {


        const { companyName,
            name,
            email,
            phone,
            state,
            district,
            status,
            comments,
            _id } = req.body




        let addFormData = {
            companyName,
            name,
            email,
            phone,
            state,
            district,
            comments,
            status,
            _id
        }



        console.log("addFormData", addFormData)



        if (_id) {

            const updatePartnerForm = await updateOneDocument(partnerForms, { _id: _id }, addFormData)
            if (updatePartnerForm && updatePartnerForm.status == 1) {
                data.status = 1
                data.message = 'Form updated successfully'
                res.send(data)
            } else {
                data.status = 0
                data.message = 'something went wrong'
                res.send(data)
            }
        } else {


            const addPartnerForm = await insertDocument(partnerForms, addFormData)

            if (addPartnerForm && addPartnerForm.status == 1) {
                data.status = 1
                data.message = 'Form submitted successfully'
                res.send(data)
            } else {
                data.status = 0
                data.message = 'something went wrong'
                res.send(data)
            }


        }






    } catch (bug) {
        data.status = 0
        data.message = 'something went wrong'
        res.send(data)
        console.log("bug found in add become partner", bug)
    }

}


const becomePartnerList = async (req, res) => {
    let data = {}
    try {

        let { status = 1,
            page = 1,
            limit = 50
        } = req.body

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;
        const becomePartnerPipeLine = [
            {
                $match: {}
            },
            {
                $project: {
                    companyName: 1,
                    name: 1,
                    email: 1,
                    phone: 1,
                    state: 1,
                    district: 1,
                    comments: 1,
                    status: 1,
                    createdAt: 1,
                    statusName: {
                        $switch: {
                            branches: [
                                { case: { $eq: ['$status', 1] }, then: "Accepted" },
                                { case: { $eq: ['$status', 2] }, then: "Rejected" },
                                { case: { $eq: ['$status', 3] }, then: "Wait Listed" },

                            ],
                            default: "New Request"
                        }
                    }
                }
            },
            {
                $skip: skip
            },
            {
                $limit: limit
            }

        ]


        const becomePartnerFormList = await getAggregation(partnerForms, becomePartnerPipeLine)

        const totalCount = await Count(partnerForms, {})

        if (becomePartnerFormList && becomePartnerFormList.status == 1) {
            data.message = 'list found'
            data.result = becomePartnerFormList.result
            data.totalCount = totalCount || 0
            data.status = 1
            res.send(data)
        } else {
            data.message = 'list not  found'
            data.totalCount = 0
            data.result = []
            data.status = 0
            res.send(data)
        }

    } catch (bug) {
        data.message = 'something went wrong'
        // data.result = []
        data.status = 0
        res.send(data)
        console.log("bug found in becomePartnerList", bug)
    }
}






const addUpdateBecomeARider = async (req, res) => {

    let data = {}
    try {

        //  name: String,
        //     email: String,
        //     phone: String,
        //     address: String,
        //     district: String,
        //     experience: Number,
        //     state: String,
        // Name
        //  Mobile number
        // Alternate number not compulsory
        // Address
        // Experience in mobile field
        // District
        // State
        const {
            // companyName,
            name,
            email,
            phone,
            altPhone,
            state,
            district,
            address,
            experience, status, _id } = req.body




        let addFormData = {
            // companyName,
            name,
            email,
            phone,
            altPhone,
            state,
            district,
            experience,
            address,
            status,

        }


        if (_id) {

            const updateRiderForm = await updateOneDocument(becomeRider, { _id: _id }, addFormData)
            if (updateRiderForm && updateRiderForm.status == 1) {
                data.status = 1
                data.message = 'Form updated successfully'
                res.send(data)
            } else {
                data.status = 0
                data.message = 'something went wrong'
                res.send(data)
            }
        } else {


            const addRiderForm = await insertDocument(becomeRider, addFormData)

            if (addRiderForm && addRiderForm.status == 1) {
                data.status = 1
                data.message = 'Form submitted successfully'
                res.send(data)
            } else {
                data.status = 0
                data.message = 'something went wrong'
                res.send(data)
            }


        }






    } catch (bug) {
        data.status = 0
        data.message = 'something went wrong'
        res.send(data)
        console.log("bug found in add become partner", bug)
    }

}


const becomeRiderList = async (req, res) => {


    let data = {}
    try {

        let { status = 1, page = 1,
            limit = 50 } = req.body

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;
        const becomeRiderListPipeLine = [
            {
                $match: {}
            },
            {
                $project: {
                    companyName: 1,
                    name: 1,
                    email: 1,
                    phone: 1,
                    address: 1,
                    district: 1,
                    experience: 1,
                    state: 1,
                    status: 1,
                    createdAt: 1,
                    statusName: {
                        $switch: {
                            branches: [
                                { case: { $eq: ['$status', 1] }, then: "Accepted" },
                                { case: { $eq: ['$status', 2] }, then: "Rejected" },
                                { case: { $eq: ['$status', 3] }, then: "Wait Listed" },

                            ],
                            default: "New Request"
                        }
                    }
                }

            },
            {
                $skip: skip
            },
            {
                $limit: limit
            }

        ]


        const becomeRiderListFormList = await getAggregation(becomeRider, becomeRiderListPipeLine)
        const totalCount = await Count(becomeRider, {})

        if (becomeRiderListFormList && becomeRiderListFormList.status == 1) {
            data.message = 'list found'
            data.result = becomeRiderListFormList.result
            data.totalCount = totalCount || 0
            data.status = 1
            res.send(data)
        } else {
            data.message = 'list not  found'
            data.totalCount = 0
            data.result = []
            data.status = 0
            res.send(data)
        }

    } catch (bug) {
        data.message = 'something went wrong'
        // data.result = []
        data.status = 0
        res.send(data)
        console.log("bug found in becomePartnerList", bug)
    }


}


const updateSmsConfig = async (req, res) => {
    let data = {};
    try {
        const { smsConfig } = req.body;


        if (!["1", "2"].includes(smsConfig)) {
            return res.send({
                status: 0,
                message: "Invalid smsConfig value. Allowed values: '1' (Production), '2' (Development)"
            });
        }

        const settings = await getOneDocument(settingschema,
            { alias: 'general' })
        console.log(settings, 'setet')
        const smsconfig = settings.result.settings.smsConfig;
        console.log(smsconfig, 'skajfklfj')

        const updated = await updateOneDocument(
            settingschema,
            { alias: 'general' },
            { $set: { "settings.smsConfig": smsConfig } }
        );
        console.log(updated, 'udapps')

        if (updated && updated?.result.modifiedCount > 0) {
            data.status = 1;
            data.message = `smsConfig updated successfully to ${smsConfig == "1" ? 'Production' : 'Development'} mode.`;
            res.send(data);
        } else {
            data.status = 0;
            data.message = "smsConfig update failed or no changes made.";
            res.send(data);
        }

    } catch (error) {
        console.error("Error in updateSmsConfig:", error);
        res.send({
            status: 0,
            message: "Something went wrong while updating smsConfig"
        });
    }
};




module.exports = {
    addUpdateBecomePartner,
    becomePartnerList,
    becomeRiderList,
    addUpdateBecomeARider,
    updateSmsConfig
}