const Complaint = require('../models/Complaint');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Student
const createComplaint = async (req, res) => {
  try {
    const { category, description, priority } = req.body;

    const complaint = await Complaint.create({
      student: req.user._id,
      roomNumber: req.user.roomNumber || 'N/A',
      category,
      description,
      priority: priority || 'medium'
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get complaints (filtered by role)
// @route   GET /api/complaints
// @access  Authenticated
const getComplaints = async (req, res) => {
  try {
    let query = {};

    // Students can only see their own complaints
    if (req.user.role === 'student') {
      query.student = req.user._id;
    }

    // Maintenance staff can see complaints assigned to them
    if (req.user.role === 'maintenance') {
      query.assignedTo = req.user._id;
    }

    // Admin and Warden can see all complaints (no filter)

    const complaints = await Complaint.find(query)
      .populate('student', 'name email roomNumber')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Authenticated
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email roomNumber')
      .populate('assignedTo', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Students can only view their own complaints
    if (req.user.role === 'student' && complaint.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update complaint (status, assignment)
// @route   PUT /api/complaints/:id
// @access  Warden/Admin/Maintenance
const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const { status, assignedTo, priority } = req.body;

    // Update fields if provided
    if (status) complaint.status = status;
    if (assignedTo) complaint.assignedTo = assignedTo;
    if (priority) complaint.priority = priority;

    // If marking as resolved, set resolvedAt timestamp
    if (status === 'resolved') {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();

    // Re-populate and return
    const updated = await Complaint.findById(complaint._id)
      .populate('student', 'name email roomNumber')
      .populate('assignedTo', 'name email');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get complaint statistics
// @route   GET /api/complaints/stats
// @access  Admin/Warden
const getStats = async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const open = await Complaint.countDocuments({ status: 'open' });
    const inProgress = await Complaint.countDocuments({ status: 'in_progress' });
    const resolved = await Complaint.countDocuments({ status: 'resolved' });

    const byCategory = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      open,
      inProgress,
      resolved,
      byCategory
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createComplaint, getComplaints, getComplaintById, updateComplaint, getStats };
