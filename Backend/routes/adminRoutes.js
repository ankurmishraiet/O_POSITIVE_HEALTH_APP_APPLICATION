const express = require('express');
const { adminLogin } = require('../controllers/auth/loginController');
const { protect } = require('../middleware/authMiddleware');
const { getTasks, addTask, toggleTask, deleteTask } = require('../controllers/admin/taskController');
const makeController = require('../controllers/admin/crudController');
const Doctor = require('../models/doctorModel');
const Hospital = require('../models/hospitalModel');
const Video = require('../models/videoModel');
const Article = require('../models/articleModel');
const upload = require('../middleware/upload');
const { videoUpload, MAX_VIDEO_MB } = require('../middleware/videoUpload');
const { uploadImage } = require('../config/cloudinary');
const { getFeedbacks, deleteFeedback } = require('../controllers/admin/feedbackAdminController');
const { getPage, updatePage } = require('../controllers/pageContentController');
const { listRequests, updateStatus, deleteRequest } = require('../controllers/contactRequestController');
const { getSubscribers, removeSubscriber } = require('../controllers/newsletterController');
const Gallery = require('../models/galleryModel');
const router = express.Router();

router.post('/login', adminLogin);

router.get('/tasks', protect, getTasks);
router.post('/tasks', protect, addTask);
router.patch('/tasks/:id', protect, toggleTask);
router.delete('/tasks/:id', protect, deleteTask);

const resources = [
  ['doctors', Doctor, 'Doctor'],
  ['hospitals', Hospital, 'Hospital'],
  ['videos', Video, 'Video'],
  ['articles', Article, 'Article'],
  ['gallery', Gallery, 'Photo'],
];

resources.forEach(([path, Model, label]) => {
  const c = makeController(Model, label);
  router.get('/' + path, protect, c.getAll);
  router.post('/' + path, protect, c.create);
  router.put('/' + path + '/:id', protect, c.update);
  router.delete('/' + path + '/:id', protect, c.remove);
});

router.get('/feedbacks', protect, getFeedbacks);
router.delete('/feedbacks/:id', protect, deleteFeedback);
router.get('/pages/:key', protect, getPage);
router.put('/pages/:key', protect, updatePage);
router.get('/contact-requests', protect, listRequests);
router.patch('/contact-requests/:id', protect, updateStatus);
router.delete('/contact-requests/:id', protect, deleteRequest);
router.get('/newsletter', protect, getSubscribers);
router.delete('/newsletter/:id', protect, removeSubscriber);

router.post('/upload', protect, (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please choose an image' });
    }
    try {
      // Cloudinary par bhejo aur online link wapas do
      const url = await uploadImage(req.file.buffer);
      res.json({ url });
    } catch (e) {
      console.log('Cloudinary upload error:', e.message);
      res.status(500).json({ message: 'Image upload failed' });
    }
  });
});

// Cloudinary makes a poster image from any video when the extension is changed to .jpg
const videoThumbnail = (url) => url.replace('/upload/', '/upload/so_1/').replace(/\.[a-z0-9]+$/i, '.jpg');

router.post('/upload-video', protect, (req, res) => {
  videoUpload.single('video')(req, res, async (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? `Video must be smaller than ${MAX_VIDEO_MB} MB` : err.message;
      return res.status(400).json({ message });
    }
    if (!req.file) return res.status(400).json({ message: 'Please choose a video' });

    try {
      const url = await uploadImage(req.file.buffer);
      res.json({ url, thumbnail: videoThumbnail(url) });
    } catch (e) {
      console.log('Cloudinary video upload error:', e.message);
      res.status(500).json({ message: 'Video upload failed' });
    }
  });
});

module.exports = router;