const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    // Try connecting to local MongoDB first
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hostel_management';
    
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
    } catch (localErr) {
      // Local MongoDB not available, use in-memory server
      console.log('⚠️  Local MongoDB not found. Starting in-memory database...');
      mongoServer = await MongoMemoryServer.create();
      const memUri = mongoServer.getUri();
      await mongoose.connect(memUri);
      console.log(`✅ MongoDB Memory Server Connected`);
      console.log('ℹ️  Data is temporary and will be lost when server stops.');
      
      // Auto-seed the in-memory database
      await seedDatabase();
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Seed function for in-memory db
const seedDatabase = async () => {
  const User = require('../models/User');
  const Room = require('../models/Room');
  const Complaint = require('../models/Complaint');
  const MaintenanceAssignment = require('../models/MaintenanceAssignment');

  // Check if already seeded
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  console.log('🌱 Seeding in-memory database...');

  // Create users
  const admin = await User.create({
    name: 'Admin User', email: 'admin@hostel.com', password: 'admin123',
    role: 'admin', contact: '9000000001'
  });

  const warden = await User.create({
    name: 'Dr. Sharma', email: 'warden@hostel.com', password: 'warden123',
    role: 'warden', contact: '9000000002'
  });

  const staff1 = await User.create({
    name: 'Raju Kumar', email: 'raju@hostel.com', password: 'staff123',
    role: 'maintenance', contact: '9000000003'
  });

  const staff2 = await User.create({
    name: 'Mohan Singh', email: 'mohan@hostel.com', password: 'staff123',
    role: 'maintenance', contact: '9000000004'
  });

  const student1 = await User.create({
    name: 'Rahul Verma', email: 'rahul@hostel.com', password: 'student123',
    role: 'student', roomNumber: 'A-101', contact: '9000000005'
  });

  const student2 = await User.create({
    name: 'Priya Patel', email: 'priya@hostel.com', password: 'student123',
    role: 'student', roomNumber: 'B-205', contact: '9000000006'
  });

  const student3 = await User.create({
    name: 'Amit Das', email: 'amit@hostel.com', password: 'student123',
    role: 'student', roomNumber: 'A-302', contact: '9000000007'
  });

  // Create rooms
  await Room.insertMany([
    { roomNumber: 'A-101', block: 'A', floor: 1, capacity: 2, occupants: [student1._id], status: 'occupied' },
    { roomNumber: 'A-102', block: 'A', floor: 1, capacity: 2, status: 'available' },
    { roomNumber: 'A-201', block: 'A', floor: 2, capacity: 3, status: 'available' },
    { roomNumber: 'A-302', block: 'A', floor: 3, capacity: 2, occupants: [student3._id], status: 'occupied' },
    { roomNumber: 'B-101', block: 'B', floor: 1, capacity: 2, status: 'maintenance' },
    { roomNumber: 'B-205', block: 'B', floor: 2, capacity: 2, occupants: [student2._id], status: 'occupied' },
  ]);

  // Create complaints
  const complaint1 = await Complaint.create({
    student: student1._id, roomNumber: 'A-101', category: 'electricity',
    description: 'Light in my room is flickering and sometimes goes off completely.',
    status: 'open', priority: 'high'
  });

  const complaint2 = await Complaint.create({
    student: student2._id, roomNumber: 'B-205', category: 'plumbing',
    description: 'Water leaking from bathroom tap, it does not close properly.',
    status: 'in_progress', priority: 'medium', assignedTo: staff1._id
  });

  const complaint3 = await Complaint.create({
    student: student1._id, roomNumber: 'A-101', category: 'internet',
    description: 'WiFi signal is very weak in my room. Cannot attend online classes.',
    status: 'resolved', priority: 'medium', assignedTo: staff2._id, resolvedAt: new Date()
  });

  const complaint4 = await Complaint.create({
    student: student3._id, roomNumber: 'A-302', category: 'room_issue',
    description: 'Window glass is broken. Cold air coming in at night.',
    status: 'open', priority: 'high'
  });

  await Complaint.create({
    student: student2._id, roomNumber: 'B-205', category: 'electricity',
    description: 'Fan making loud noise and wobbling.',
    status: 'open', priority: 'low'
  });

  // Create assignments
  await MaintenanceAssignment.create({
    complaint: complaint2._id, staff: staff1._id, assignedBy: warden._id,
    status: 'in_progress', notes: 'Check bathroom tap and fix washer'
  });

  await MaintenanceAssignment.create({
    complaint: complaint3._id, staff: staff2._id, assignedBy: warden._id,
    status: 'completed', notes: 'WiFi router replaced', completedAt: new Date()
  });

  console.log('✅ Database seeded with demo data!');
  console.log('📧 Login: admin@hostel.com/admin123, rahul@hostel.com/student123');
};

module.exports = connectDB;
