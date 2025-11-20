
const multer = require('multer')
const path = require('path')
const sharp = require('sharp')
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
    region: 'ap-south-1',
    credentials: {
        accessKeyId: process.env.ACCESS_KEY,
        
        secretAccessKey: process.env.SECRET_ACCESS_KEY,
    },
});

const BUCKET_NAME = process.env.BUCKET_NAME;

function commonUpload() {
    const storage = multer.memoryStorage();

    const uploaded = multer({
        storage: storage,
        limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
        fileFilter: (req, file, cb) => {
            // Optionally filter allowed image types
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(file.mimetype)) {
                return cb(new Error('Only JPEG, PNG, and WEBP images are allowed'), false);
            }
            cb(null, true);
        },
    });

    return uploaded;
}


function uploadExcelFile() {
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, 'uploads/');
        },
        filename: function (req, file, cb) {
            cb(null, Date.now() + '-' + file.originalname);
        }
    });

    const upload = multer({ storage });


    return upload
}
// function commonUpload(destinationPath) {
//     var storage = multer.diskStorage({
//         destination: function (req, file, callback) {
//             callback(null, destinationPath);
//         },
//         filename: function (req, file, callback) {
//             const uploadName = file.originalname.split('.');
//             const extension = '.' + uploadName[uploadName.length - 1];
//             const fileName = Date.now().toString();

//             // Create a unique file name for both original and fallback images
//             const originalFileName = fileName + extension;
//             const webpFileName = fileName + '.webp';

//             // Store the original image and its WebP version
//             req.uploadedFiles = {
//                 original: originalFileName,
//                 webp: webpFileName,
//             };


//             callback(null, originalFileName);
//         }
//     });

//     var uploaded = multer({
//         storage: storage,
//         limits: { fileSize: 25 * 1024 * 1024 } // Adjusted to fileSize instead of fieldSize
//     });

//     return uploaded;


// }
// const processImages = async (req, res, next) => {
//     if (req.files) {
//         try {
//             const promises = req.files.map(async (file) => {

//                 let splitwebpFormatCheck = file.filename.split('.')

//                 let webpFormatCheck = splitwebpFormatCheck[splitwebpFormatCheck.length - 1]

//                 // console.log("webpFormatCheck", webpFormatCheck)

//                 if (webpFormatCheck != 'webp') {
//                     const originalImagePath = path.join(file.destination, file.filename);
//                     console.log(originalImagePath);

//                     const webpImagePath = path.join(file.destination, `${file.filename.split('.')[0]}.webp`);

//                     // Convert to WebP using sharp   
//                     await sharp(originalImagePath).toFile(webpImagePath);

//                     return {
//                         original: originalImagePath,
//                         webp: webpImagePath,
//                     };
//                 } else {
//                     return {
//                         original: path.join(file.destination, file.filename),
//                         webp: path.join(file.destination, file.filename),
//                     };
//                 }

//             });

//             req.processedImages = await Promise.all(promises);

//             next();
//         } catch (error) {
//             console.error('Error processing images:', error);
//             return res.status(500).json({ status: 0, message: 'Image processing error' });
//         }
//     } else {
//         next();
//     }
// };
const uploadToS3 = async (buffer, key, contentType) => {
    const uploadParams = {
        Bucket: BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        // ACL: 'public-read', // Optional: allows public URL access
    };

    await s3.send(new PutObjectCommand(uploadParams));
    const region = 'ap-south-1';

    const url = `https://${BUCKET_NAME}.s3.${region}.amazonaws.com/${key}`;

    return url
};

const processImages = async (req, res, next) => {
    if (req.files && req.files.length > 0) {
        try {
            const promises = req.files.map(async (file) => {
                const fileExt = path.extname(file.originalname).toLowerCase();
                const baseName = path.basename(file.originalname, fileExt);
                const mimeType = file.mimetype;

                // Upload original image
                const originalKey = `riderProfile/${Date.now()}-${file.originalname}`;
                const originalUrl = await uploadToS3(file.buffer, originalKey, mimeType);

                // Convert and upload WebP if not already in WebP format    AAAAAAAAAaaaa   ```````````````````````
                let webpUrl;
                let webpKey;
                if (fileExt !== '.webp') {
                    const webpBuffer = await sharp(file.buffer).webp().toBuffer();
                    webpKey = `riderProfile/${Date.now()}-${baseName}.webp`;
                    webpUrl = await uploadToS3(webpBuffer, webpKey, 'image/webp');
                } else {
                    webpUrl = originalUrl; // Same file is already webp
                }

                console.log("originalUrl", originalUrl)

                return {
                    original: originalKey,
                    webp: webpKey,
                };
            });

            req.processedImages = await Promise.all(promises);
            next();
        } catch (error) {
            console.error('Error processing images:', error);
            return res.status(500).json({ status: 0, message: 'Image processing error' });
        }
    } else {
        next();
    }
}

const processSingleImage = async (req, res, next) => {
    if (req.file) {
        try {
            const file = req.file;

            const fileExt = path.extname(file.originalname).toLowerCase();
            const baseName = path.basename(file.originalname, fileExt);
            const mimeType = file.mimetype;

            const folder = 'user-profiles';
            const timestamp = Date.now();

            const originalKey = `${folder}/${timestamp}-${file.originalname}`;
            await uploadToS3(file.buffer, originalKey, mimeType); // upload but don't use returned URL

            let webpKey;

            if (fileExt !== '.webp') {
                const webpBuffer = await sharp(file.buffer).webp().toBuffer();
                webpKey = `${folder}/${timestamp}-${baseName}.webp`;
                await uploadToS3(webpBuffer, webpKey, 'image/webp');
            } else {
                webpKey = originalKey; // already webp
            }

            req.imageUrls = {
                original: originalKey,
                webp: webpKey,
            };

            next();
        } catch (error) {
            console.error('Error processing image:', error);
            return res.status(500).json({ status: 0, message: 'Image processing error' });
        }
    } else {
        next();
    }
};


module.exports = {
    commonUpload,
    processImages,
    uploadExcelFile,
    processSingleImage
}