const { getOneDocument, insertDocument, updateOneDocument, getDocument, getCount, getAggregation } = require('../../Model/dbQuery')
const bcrypt = require('bcryptjs');
const { ObjectId } = require('mongodb')
const admin = require('../../Schema/administrator.schema')
const mongoose = require('mongoose')


const getAdminList = async (req, res) => {
    try {
        let {
            page = 1,
            limit = 10,
            sortField = 'createdAt',
            sortOrder = 'desc',
            role = 'admin',
            search = ''
        } = req.body;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;
        const sortDir = sortOrder == 'asc' ? 1 : -1;

        const matchStage = {
            status: { $ne: 0 },
            role: role


        };

        if (search) {
            matchStage.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { userName: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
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

        const aggregationResult = await getAggregation(admin, pipeline);

        if (aggregationResult.status == 1) {
            const list = aggregationResult.result[0]?.list || [];
            const total = aggregationResult.result[0]?.totalCount[0]?.count || 0;

            return res.send({
                status: 1,
                message: 'Admin fetched successfully',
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

const getAdminEdit = async (req, res) => {
    try {

        const { id } = req.body
        result = await getOneDocument(admin, { _id: new mongoose.Types.ObjectId(id) });

        return res.send({
            status: 1,
            message: 'Admin fetched successfully',
            result: result
        });

    }
    catch (error) {
        return res.send({
            message: 'Server Error',
            error: error.message
        });
    }
}



const deleteAdmin = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };
    try {
        const { id } = req.body

        result = await updateOneDocument(admin, { _id: new mongoose.Types.ObjectId(id) }, { status: '0' });


        if (result.status == 1) {
            data.status = 1;
            data.message = "Admin deleted successfully";

        }
        return res.send(data);
    }
    catch (error) {
        data.message = "Server Error";
        data.error = error.message;

        return res.send(data);
    }

}

const saveAdmin = async (req, res) => {
    try {

        const {
            _id,
            firstName,
            lastName,
            username,
            email,
            confirmPassword,
            phoneNumber,
            privileges = [],
            status = 1,
            role = 'admin'
        } = req.body;

        const data = {
            firstName,
            lastName,
            userName: username,
            email,
            status,
            privileges,
            role,
            phone: phoneNumber.number.replace(/ /g, ''),
            code: phoneNumber.dialCode,
        };


        let checkPhone = { phone: data.phone, status: 1 }

        if (_id) {
            checkPhone._id = { $ne: new mongoose.Types.ObjectId(_id) }
        }
        const getDupAdmin = await getOneDocument(admin, checkPhone)


        if (getDupAdmin && getDupAdmin.status == 1) {
            res.send({
                status: 0,
                message: "Mobile Number Already Exists"
            })

            return
        }

        if (confirmPassword) {
            data.password = bcrypt.hashSync(confirmPassword, bcrypt.genSaltSync(8), null);
        }
        let messageName;
        if (role == 'admin') {
            messageName = 'Admin'
        } else {
            messageName = 'Sub Admin'
        }
        console.log("_id", _id)
        if (_id) {

            const result = await updateOneDocument(
                admin,
                { _id: new ObjectId(_id) },
                data
            );

            if (result.status == 1) {

                return res.send({
                    status: 1,
                    message: messageName + " " + "updated successfully",
                    result: result.result
                });
            } else {
                return res.send({
                    status: 0,
                    message: "Failed to update " + messageName
                });
            }
        } else {

            const existingAdmin = await getOneDocument(admin, { userName: { $regex: username, $options: 'i' } });

            if (existingAdmin.status == 1 && existingAdmin.result) {
                return res.status(400).send({ message: 'Username already exists' });
            }

            const result = await insertDocument(admin, data);

            if (result.status == 1) {
                return res.send({
                    status: 1,
                    message: messageName + " " + "created successfully",
                    result: result.result
                });
            } else {
                return res.send({
                    status: 0,
                    message: "Failed to create " + messageName
                });
            }
        }
    } catch (error) {
        console.log(error, 'ERRRRRR');

        return res.send({
            status: 0,
            message: "Server Error",
            error: error.message
        });
    }
};

const updateAdminStatus = async (req, res) => {
    const data = {
        status: 0,
        message: "Something went wrong",
    };
    try {
        const { id, status } = req.body


        result = await updateOneDocument(admin, { _id: new ObjectId(id) }, { status: status });


        if (result.status == 1) {
            data.status = 1;
            data.message = "Admin Status Updated Successfully";

        }
        return res.send(data);
    }
    catch (error) {
        data.message = "Server Error";
        data.error = error.message;

        return res.send(data);
    }

}

const sanitizePhoneNumber = (number) =>
    Number(number?.replace(/\D/g, "")).toString() || "";

const editAdminProfile = async (req, res) => {
    let data = {};
    try {
        const {
            _id,
            firstName,
            lastName,
            phoneNumber,
            phoneNumberCode,
            email
        } = req.body;

        if (!_id) {
            data.message = "Admin ID is required for editing";
            data.status = 0;
            return res.status(400).send(data);
        }

        const userProfileImg = req.files ? req.files.filename : null;

        const cleanedPhoneNumber = sanitizePhoneNumber(phoneNumber);
        const phoneCheckQuery = {
            code: phoneNumberCode,
            phone: cleanedPhoneNumber,
            _id: { $ne: new mongoose.Types.ObjectId(_id) }
        };

        const emailCheckQuery = {
            email: email,
            _id: { $ne: new mongoose.Types.ObjectId(_id) }
        };

        const existingPhone = await admin.findOne(phoneCheckQuery);
        if (existingPhone) {
            data.message = "Phone number already exists";
            data.status = 0;
            return res.status(200).send(data);
        }

        const existingEmail = await admin.findOne(emailCheckQuery);
        if (existingEmail) {
            data.message = "Email already exists";
            data.status = 0;
            return res.status(200).send(data);
        }

        const adminObj = {
            firstName,
            lastName,
            phone: cleanedPhoneNumber,
            code: phoneNumberCode,
            email,
            updatedAt: new Date(),
        };

        if (userProfileImg) {
            adminObj.image = userProfileImg;
        }

        if (req.processedImages && req.processedImages.length > 0) {
            const adminProfile = req.processedImages.find(
                (img, idx) => req.files[idx].fieldname === "userProfileImg"
            );
            if (userProfileImg !== "same" && adminProfile) {
                adminObj.image = adminProfile.webp || adminProfile.original;
            }
        }

        const result = await admin.updateOne(
            { _id: new mongoose.Types.ObjectId(_id) },
            { $set: adminObj }
        );

        if (result.modifiedCount > 0) {
            data.status = 1;
            data.message = "Admin updated successfully";
            data.result = await admin.findOne({ _id: new mongoose.Types.ObjectId(_id) });
        } else {
            data.status = 0;
            data.message = "Failed to update admin or no changes made";
        }

        return res.status(200).send(data);
    } catch (error) {
        data.message = "Server Error";
        data.error = error.message;
        console.log("Error in editUser:", error);
        return res.status(400).send(data);
    }
};

module.exports = {

    getAdminList,
    deleteAdmin,
    updateAdminStatus,
    getAdminEdit,
    saveAdmin,
    editAdminProfile

}