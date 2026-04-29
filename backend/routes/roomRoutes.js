const express = require('express');
const router = express.Router();
const { getRooms, createRoom } = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', authorize('admin', 'warden'), getRooms);
router.post('/', authorize('admin'), createRoom);

module.exports = router;
