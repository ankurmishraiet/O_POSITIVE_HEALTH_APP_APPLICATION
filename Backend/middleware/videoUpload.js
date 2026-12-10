const multer = require('multer');

const MAX_VIDEO_MB = Number(process.env.MAX_VIDEO_MB) || 50;

const videoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_VIDEO_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only video files are allowed'));
  },
});

module.exports = { videoUpload, MAX_VIDEO_MB };
