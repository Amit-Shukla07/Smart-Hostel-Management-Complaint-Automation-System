const express = require('express');
const router = express.Router();
const { getUsers, getStaff } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', authorize('admin'), getUsers);
router.get('/staff', authorize('admin', 'warden'), getStaff);

module.exports = router;
