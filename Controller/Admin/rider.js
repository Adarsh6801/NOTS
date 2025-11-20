
const { getOneDocument, insertDocument, updateOneDocument, getDocument, getAggregation, deleteDocument } = require('../../Model/dbQuery')

const { ObjectId } = require('mongodb')
const rider = require('../../Schema/rider.schema');
const { Types } = require('mongoose');

const addEditRider = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };

    try {
        const {
            riderId,
            riderName,
            phoneNumber,
            phoneNumberCode,
            stateId,
            districtId,
            pincodesId,
            stateName,
            districtName,
            pincodesName,
            pincodesValue,
            status

        } = req.body;



        // const parsedPhone = typeof phoneNumber == 'string' ? JSON.parse(phoneNumber) : phoneNumber;
        // console.log("req.files", req.processedImages)




        const riderProfileImg = req.processedImages?.length > 0 ? req.processedImages[0].webp : null;


        const phone_Number = {
            code: phoneNumberCode,
            number: phoneNumber?.replace(/\D/g, ""),
        };

        const phoneCheckQuery = {
            'phoneNumber.code': phoneNumberCode,
            'phoneNumber.number': phone_Number.number,
        };



        if (riderId) {
            phoneCheckQuery._id = { $ne: new ObjectId(riderId) };
        }


        // console.log(phoneCheckQuery, 'phoneCheckQuery');


        const existingPhone = await getOneDocument(rider, phoneCheckQuery);
        // console.log(existingPhone, 'eeeee');

        // console.log(existingPhone, 'exiiss');

        if (existingPhone.status == 1 && existingPhone.result) {
            data.message = "Phone number already exists";
            data.status = 0
            return res.status(200).send(data);
        }



        const pincodesArray = typeof pincodesId == 'string'
            ? pincodesId.split(',')
            : Array.isArray(pincodesId) ? pincodesId : [pincodesId];
        const pincodesArrayValue = typeof pincodesValue == 'string'
            ? pincodesValue.split(',')
            : Array.isArray(pincodesValue) ? pincodesValue : [pincodesValue];

        const pincodesNamesArray = typeof pincodesName == 'string'
            ? pincodesName.split(',')
            : Array.isArray(pincodesName) ? pincodesName : [pincodesName];

        // console.log("pincodesArray", pincodesArray)

        const districtIdValue = typeof districtId == 'string'
            ? districtId.split(',')
            : Array.isArray(districtId) ? districtId : [districtId];
        const districtIdValueName = typeof districtName == 'string'
            ? districtName.split(',')
            : Array.isArray(districtName) ? districtName : [districtName];




        const riderObj = {
            riderName,
            phoneNumber: phone_Number,
            stateId: new ObjectId(stateId),
            districtId: districtIdValue,
            pincodesId: pincodesArray,
            pincode: pincodesArrayValue,
            stateName,
            districtName: districtIdValueName,
            pincodesName: pincodesNamesArray,
            status: status,
            updatedAt: new Date()
        };




        if (riderProfileImg) {
            riderObj.riderProfileImg = riderProfileImg;
        }

        console.log(riderProfileImg, 'riderProfileIMag');

        // if (req.files) {
        //     const riderProfile = req.files.find(file => file.fieldname == 'riderProfileImg');
        //     console.log(riderProfile, 'riderProfileIMag232');
        //     if (riderProfileImg != 'same' && riderProfile) {
        //         console.log(riderProfile.path, 'riderProfile.path');

        //         riderObj.riderProfileImg = riderProfile.path;
        //     }
        // }

        if (req.processedImages && req.processedImages.length > 0) {
            const riderProfile = req.processedImages.find((img, idx) => req.files[idx].fieldname == 'riderProfileImg');
            if (riderProfileImg != 'same' && riderProfile) {
                riderObj.riderProfileImg = riderProfile.webp || riderProfile.original;
            }
        }




        console.log(riderObj, 'riderObj');


        let result;

        if (riderId) {

            result = await updateOneDocument(rider, { _id: new ObjectId(riderId) }, riderObj);
            if (result.status == 1) {
                data.status = 1;
                data.message = "Rider updated successfully";
                data.result = result.data;
            }
        } else {

            riderObj.createdAt = new Date();
            result = await insertDocument(rider, riderObj);
            if (result.status == 1) {
                data.status = 1;
                data.message = "Rider added successfully";
                data.result = result.data;
            }
        }

        return res.status(200).send(data);

    } catch (error) {
        data.message = "Server Error";
        data.error = error.message;
        console.log("Error in addEditRider:", error);
        return res.status(400).send(data);
    }
};



const getRider = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };
    try {
        const { id } = req.body

        const riderData = await getOneDocument(rider, { _id: id });
        console.log(riderData, 'riderData');

        if (riderData.status == 1) {
            data.status = 1;
            data.message = "Rider updated successfully";
            data.result = riderData.result;
        }
        return res.send(data);
    }
    catch (error) {
        data.message = "Server Error";
        data.error = error.message;

        return res.send(data);
    }

}

const getRiderList = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 50,
            sortField = 'createdAt',
            sortOrder = 'desc',
            search = ''
        } = req.body;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;
        const sortDir = sortOrder == 'asc' ? 1 : -1;

        const matchStage = {
            status: { $ne: 0 }
        };


        if (search) {
            matchStage.$or = [
                { riderName: { $regex: search, $options: "i" } },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $toString: "$phoneNumber.number" },
                            regex: search,
                            options: "i"
                        }
                    }
                }
            ];
        }



        const pipeline = [
            { $match: matchStage },
            {
                $facet: {
                    list: [
                        { $sort: { [sortField]: sortDir } },
                        { $skip: skip },
                        { $limit: limit }
                    ],
                    totalCount: [
                        { $count: 'count' }
                    ]
                }
            }
        ];

        const aggregationResult = await getAggregation(rider, pipeline);

        if (aggregationResult.status == 1) {
            const list = aggregationResult.result[0]?.list || [];
            const total = aggregationResult.result[0]?.totalCount[0]?.count || 0;

            return res.send({
                status: 1,
                message: 'Riders fetched successfully',
                result: {
                    list,
                    total,
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                }
            });
        } else {
            return res.send({
                message: 'No data found',
                result: {
                    list: [],
                    total: 0,
                    currentPage: page,
                    totalPages: 0
                }
            });
        }

    } catch (error) {
        return res.send({
            message: 'Server Error',
            error: error.message
        });
    }
};

const deleteRider = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };
    try {
        const { id } = req.body

        // result = await updateOneDocument(rider, { _id: new ObjectId(id) }, { status: '0' });
        result = await deleteDocument(rider, { _id: new ObjectId(id) });


        if (result.status == 1) {
            data.status = 1;
            data.message = "Rider deleted successfully";

        }
        return res.send(data);
    }
    catch (error) {
        data.message = "Server Error";
        data.error = error.message;

        return res.send(data);
    }

}

const updateStatus = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };
    try {
        const { id, status } = req.body


        result = await updateOneDocument(rider, { _id: new ObjectId(id) }, { status: status });


        if (result.status == 1) {
            data.status = 1;
            data.message = "Rider Status Updated Successfully";

        }
        return res.send(data);
    }
    catch (error) {
        data.message = "Server Error";
        data.error = error.message;

        return res.send(data);
    }

}




module.exports = {
    addEditRider,
    getRider,
    getRiderList,
    deleteRider,
    updateStatus

}