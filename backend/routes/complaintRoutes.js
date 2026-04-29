const express = require('express');
const router = express.Router();
const { 
  createComplaint, 
  getComplaints, 
  getComplaintById, 
  updateComplaint,
  getStats 
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Stats route (must be before /:id to avoid conflict)
router.get('/stats', authorize('admin', 'warden'), getStats);

// Student creates complaint
router.post('/', authorize('student'), createComplaint);

// Get complaints (filtered by role automatically in controller)
router.get('/', getComplaints);

// Get single complaint
router.get('/:id', getComplaintById);

// Update complaint (warden, admin, or maintenance can update)
router.put('/:id', authorize('admin', 'warden', 'maintenance'), updateComplaint);

module.exports = router;
