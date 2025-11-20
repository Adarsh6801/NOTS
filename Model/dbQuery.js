// var { admins } = require('../Schema/administrator.schema')

const insertDocument = async (collection, insertdata) => {
    let data = {}
    // console.log("insertdata", insertdata)
    try {


        let result = await collection.create(insertdata)



        if (result && result._id) {
            data.status = 1
            data.result = result

            return data

        } else {

            data.status = 0
            data.result = result
            return data
        }

    } catch (bug) {
        console.log("error in insert document", bug)
        data.status = 0
        data.result = bug

        return data


    }
}

const getDocument = async (collection, criteria) => {
    let data = {}
    try {
        let result = await collection.find(criteria).sort({ createdAt: -1 })

        if (result && result.length > 0) {
            data.status = 1
            data.result = result
            return data
        } else {
            data.status = 0
            data.result = []
            return data
        }
    } catch (bug) {
        console.log("Bug found in getDocument", bug)
        data.status = 0
        data.result = []
        return data
    }
}



const getOneDocument = async (collection, criteria) => {
    let data = {}
    try {

        // console.log("sdfghjkl", collection)
        let result = await collection.findOne(criteria)


        if (result && result._id) {
            data.status = 1
            data.result = result

            return data
        } else {
            data.status = 0
            data.result = {}

            return data
        }





    } catch (bug) {
        console.log("bug found in get one document", bug)
        data.status = 0
        data.result = {}

        return data
    }


}


const updateOneDocument = async (collection, criteria, updateData) => {
    let data = {}
    try {
        let result = await collection.updateOne(criteria, updateData)

        if (result && result.modifiedCount > 0) {
            data.status = 1
            data.result = result

            return data
        } else {
            data.status = 0
            data.result = result

            return data
        }



    } catch (bug) {
        console.log("bug found in updateOneDocument", bug)

        data.status = 0
        data.error = bug

        return data

    }
}


const updateAllDocument = async (collection, criteria, updateData) => {
    let data = {}
    try {

        let result = await collection.updateMany(criteria, updateData)
        if (result && result.modifiedCount > 0) {
            data.status = 1
            data.result = result

            return data
        } else {
            data.status = 0
            data.result = result

            return data
        }
    } catch (bug) {
        console.log("bug found in updateAllDocument", bug)

        data.status = 0
        data.result = result

        return data
    }
}

const deleteDocument = async (collection, criteria) => {
    let data = {}
    try {


        let result = await collection.deleteMany(criteria)

        if (result && result.deletedCount > 0) {
            data.status = 1
            data.result = result

            return data
        } else {
            data.status = 0
            data.result = result

            return data
        }

    } catch (bug) {
        data.status = 0
        data.result = result

        console.error("bug found in deleteDocument", bug)
        return data
    }
}

const getAggregation = async (collection, pipeline) => {
    let data = {}
    try {


        // console.log("collection", collection)
        // console.log("pipeline", pipeline)

        let result = await collection.aggregate(pipeline)
        if (result && result.length > 0) {
            data.status = 1
            data.result = result

            return data
        } else {
            data.status = 0
            data.result = result

            return data
        }

    } catch (bug) {
        console.error("boug found in get aggreagtion", bug)

        data.status = 0
        // data.result = result

        return data
    }

}

const Count = async (collection, query) => {

    try {


        let totalCount = await collection.countDocuments(query)




        return totalCount



    } catch (bug) {
        console.log("bug found in get count api", bug)
    }

}

module.exports = {
    insertDocument,
    getOneDocument,
    getDocument,
    updateOneDocument,
    updateAllDocument,
    deleteDocument,
    getAggregation,
    Count
}