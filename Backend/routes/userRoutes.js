const express = require('express');
const router = express.Router();
const { register, login, forgotPassword, resetPassword } = require('../controllers/user/userAuthController');
const { getProfile, updateProfile, changePassword } = require('../controllers/user/userProfileController');
const { getMembers, addMember, updateMember, deleteMember } = require('../controllers/user/familyController');
const { sendOtp, verifyOtp } = require('../controllers/user/otpAuthController');
const { search, getCities } = require('../controllers/user/searchController');
const { subscribe } = require('../controllers/newsletterController');
const { getPage } = require('../controllers/pageContentController');
const { createRequest, getSpecialities } = require('../controllers/contactRequestController');
const Gallery = require('../models/galleryModel');
const rateLimit = require('../utils/rateLimit');

const sendLimit = rateLimit('send', { perTarget: 5, perIp: 20 });
const tryLimit = rateLimit('try', { perTarget: 10, perIp: 50 });

const { addFeedback } = require('../controllers/user/feedbackController');
const { getRecords, addRecord, deleteRecord } = require('../controllers/user/healthRecordController');
const { userProtect } = require('../middleware/userProtect');
const recordUpload = require('../middleware/recordUpload');
const { chat } = require('../controllers/user/chatController');
const makeController = require('../controllers/admin/crudController');
const Doctor = require('../models/doctorModel');
const Hospital = require('../models/hospitalModel');
const Video = require('../models/videoModel');
const Article = require('../models/articleModel');
const nodePath = require('path');

// Email wale auth routes
router.post('/auth/register', sendLimit, register);
router.post('/auth/login', tryLimit, login);
router.post('/auth/forgot-password', sendLimit, forgotPassword);
router.post('/auth/reset-password', tryLimit, resetPassword);
router.post('/auth/otp/send', sendLimit, sendOtp);
router.post('/auth/otp/verify', tryLimit, verifyOtp);

router.get('/search', search);
router.get('/cities', getCities);
router.post('/newsletter/subscribe', subscribe);
router.get('/pages/:key', getPage);
router.post('/contact', createRequest);
router.get('/specialities', getSpecialities);

router.post('/chat', chat);

router.get('/profile', userProtect, getProfile);
router.put('/profile', userProtect, updateProfile);
router.put('/profile/password', userProtect, changePassword);

router.get('/family', userProtect, getMembers);
router.post('/family', userProtect, addMember);
router.put('/family/:id', userProtect, updateMember);
router.delete('/family/:id', userProtect, deleteMember);


router.post('/feedback', userProtect, addFeedback);

router.get('/records', userProtect, getRecords);
router.post(
  '/records',
  userProtect,
  (req, res, next) => {
    recordUpload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  addRecord
);
router.delete('/records/:id', userProtect, deleteRecord);

const resources = [
  ['doctors', Doctor, 'Doctor'],
  ['hospitals', Hospital, 'Hospital'],
  ['videos', Video, 'Video'],
  ['articles', Article, 'Article'],
  ['gallery', Gallery, 'Photo'],
];

resources.forEach(([path, Model, label]) => {
  const c = makeController(Model, label);
  router.get('/' + path, c.getAll);
  router.get('/' + path + '/:id', c.getOne);
});
router.use('/uploads', express.static(nodePath.join(__dirname, '..', 'uploads')));

module.exports = router;