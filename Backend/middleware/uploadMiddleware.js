const multer = require("multer");
const { uploadImage } = require("../config/cloudinary"); // path to your helper file

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only PDF, JPG and PNG files are allowed"));
  },
});

// Uploads the file to Cloudinary and puts the link in req.documentUrl
const uploadToCloudinary = async (req, res, next) => {
  try {
    if (req.file) {
      req.documentUrl = await uploadImage(req.file.buffer);
    }
    next();
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    res.status(502).json({
      success: false,
      message: "Failed to upload document. Please try again.",
    });
  }
};

module.exports = upload;
module.exports.uploadToCloudinary = uploadToCloudinary;