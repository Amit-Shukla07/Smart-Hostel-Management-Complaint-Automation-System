const Room = require('../models/Room');

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Admin/Warden
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate('occupants', 'name email')
      .sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a room
// @route   POST /api/rooms
// @access  Admin
const createRoom = async (req, res) => {
  try {
    const { roomNumber, block, floor, capacity } = req.body;

    const existingRoom = await Room.findOne({ roomNumber });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room already exists' });
    }

    const room = await Room.create({ roomNumber, block, floor, capacity });
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getRooms, createRoom };
