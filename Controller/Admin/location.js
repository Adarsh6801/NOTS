
const { getOneDocument, getDocument, insertDocument } = require('../../Model/dbQuery')
const district = require('../../Schema/district.schema')
const pincodes = require('../../Schema/pincode.schema')
const state = require('../../Schema/state.schema')
const { ObjectId } = require('mongodb');



const getState = async (req, res) => {

    let data = {
        status: 0
    }
    try {



        const statelist = await getDocument(state, { status: 1 })


        if (statelist && statelist.result && statelist.result.length > 0) {

            data.status = 1
            data.message = "State List fetched Successfully"
            data.result = statelist.result

            res.send(data)

        } else {

            data.message = "something went wrong"


            res.send(data)
        }



    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug

        res.send(data)
        console.log("bug found in add series api", bug)
    }


}


const getDistrict = async (req, res) => {
    const { id } = req.body

    let data = {
        status: 0
    }
    try {



        const districtlist = await getDocument(district, { status: 1, parent_id: new ObjectId(id) })

        if (districtlist && districtlist.result && districtlist.result.length > 0) {

            data.status = 1
            data.message = "District List fetched Successfully"
            data.result = districtlist.result

            res.send(data)

        } else {

            data.message = "something went wrong"


            res.send(data)
        }



    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug

        res.send(data)
        console.log("bug found in add series api", bug)
    }


}


const getPincode = async (req, res) => {
    const { id } = req.body
    let data = {
        status: 0
    }
    try {
        const pincodelist = await getDocument(pincodes, { status: 1, parent_id: { $in: id } })

        // console.log(pincodelist, 'ss');


        if (pincodelist && pincodelist.result && pincodelist.result.length > 0) {

            data.status = 1
            data.message = "Pincode List fetched Successfully"
            data.result = pincodelist.result

            res.send(data)

        } else {

            data.message = "something went wrong"


            res.send(data)
        }



    } catch (bug) {
        data.message = "something went wrong"
        data.error = bug

        res.send(data)
        console.log("bug found in add series api", bug)
    }

}




module.exports = {
    getPincode,
    getDistrict,
    getState
}