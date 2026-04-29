const MaintenanceSchedule = require('../models/MaintenanceSchedule');
const MaintenanceAssignment = require('../models/MaintenanceAssignment');
const Complaint = require('../models/Complaint');

// @desc    Get all schedules
// @route   GET /api/schedules
// @access  Admin/Warden
const getSchedules = async (req, res) => {
  try {
    const schedules = await MaintenanceSchedule.find()
      .populate('assignedTo', 'name')
      .populate('createdBy', 'name')
      .sort({ nextDueDate: 1 });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a schedule
// @route   POST /api/schedules
// @access  Admin/Warden
const createSchedule = async (req, res) => {
  try {
    const { title, description, assignedTo, frequency, nextDueDate } = req.body;

    const schedule = await MaintenanceSchedule.create({
      title,
      description,
      assignedTo,
      createdBy: req.user._id,
      frequency,
      nextDueDate
    });

    res.status(201).json(schedule);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a schedule
// @route   PUT /api/schedules/:id
// @access  Admin/Warden
const updateSchedule = async (req, res) => {
  try {
    const schedule = await MaintenanceSchedule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a schedule
// @route   DELETE /api/schedules/:id
// @access  Admin/Warden
const deleteSchedule = async (req, res) => {
  try {
    const schedule = await MaintenanceSchedule.findByIdAndDelete(req.params.id);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }
    res.json({ message: 'Schedule removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getSchedules, createSchedule, updateSchedule, deleteSchedule };
