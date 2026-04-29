const express = require('express');
const router = express.Router();
const { 
  createAssignment, 
  getMyAssignments, 
  updateAssignment,
  getAllAssignments 
} = require('../controllers/assignmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Warden/Admin creates assignment
router.post('/', authorize('admin', 'warden'), createAssignment);

// Get all assignments (admin/warden)
router.get('/', authorize('admin', 'warden'), getAllAssignments);

// Maintenance staff gets their assignments
router.get('/my', authorize('maintenance'), getMyAssignments);

// Maintenance staff updates assignment
router.put('/:id', authorize('maintenance'), updateAssignment);

module.exports = router;
