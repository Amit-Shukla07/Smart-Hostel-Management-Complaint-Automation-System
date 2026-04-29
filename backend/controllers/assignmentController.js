const MaintenanceAssignment = require('../models/MaintenanceAssignment');
const Complaint = require('../models/Complaint');

// @desc    Create assignment (assign complaint to maintenance staff)
// @route   POST /api/assignments
// @access  Warden/Admin
const createAssignment = async (req, res) => {
  try {
    const { complaintId, staffId, notes } = req.body;

    // Check if complaint exists
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Update the complaint with assignedTo and status
    complaint.assignedTo = staffId;
    complaint.status = 'in_progress';
    await complaint.save();

    // Create assignment record
    const assignment = await MaintenanceAssignment.create({
      complaint: complaintId,
      staff: staffId,
      assignedBy: req.user._id,
      notes: notes || ''
    });

    const populated = await MaintenanceAssignment.findById(assignment._id)
      .populate('complaint')
      .populate('staff', 'name email')
      .populate('assignedBy', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get my assignments (maintenance staff)
// @route   GET /api/assignments/my
// @access  Maintenance
const getMyAssignments = async (req, res) => {
  try {
    const assignments = await MaintenanceAssignment.find({ staff: req.user._id })
      .populate({
        path: 'complaint',
        populate: { path: 'student', select: 'name email roomNumber' }
      })
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update assignment status
// @route   PUT /api/assignments/:id
// @access  Maintenance
const updateAssignment = async (req, res) => {
  try {
    const assignment = await MaintenanceAssignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const { status, notes } = req.body;

    if (status) assignment.status = status;
    if (notes) assignment.notes = notes;

    // If completed, update complaint status and set completion time
    if (status === 'completed') {
      assignment.completedAt = new Date();
      
      // Also update the complaint to resolved
      await Complaint.findByIdAndUpdate(assignment.complaint, {
        status: 'resolved',
        resolvedAt: new Date()
      });
    }

    if (status === 'in_progress') {
      await Complaint.findByIdAndUpdate(assignment.complaint, {
        status: 'in_progress'
      });
    }

    await assignment.save();

    const populated = await MaintenanceAssignment.findById(assignment._id)
      .populate({
        path: 'complaint',
        populate: { path: 'student', select: 'name email roomNumber' }
      })
      .populate('assignedBy', 'name email');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all assignments
// @route   GET /api/assignments
// @access  Admin/Warden
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await MaintenanceAssignment.find()
      .populate({
        path: 'complaint',
        populate: { path: 'student', select: 'name email roomNumber' }
      })
      .populate('staff', 'name email')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createAssignment, getMyAssignments, updateAssignment, getAllAssignments };
