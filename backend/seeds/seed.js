const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const MaintenanceAssignment = require('../models/MaintenanceAssignment');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    await Complaint.deleteMany({});
    await MaintenanceAssignment.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@hostel.com',
      password: 'admin123',
      role: 'admin',
      contact: '9000000001'
    });

    const warden = await User.create({
      name: 'Dr. Sharma',
      email: 'warden@hostel.com',
      password: 'warden123',
      role: 'warden',
      contact: '9000000002'
    });

    const staff1 = await User.create({
      name: 'Raju Kumar',
      email: 'raju@hostel.com',
      password: 'staff123',
      role: 'maintenance',
      contact: '9000000003'
    });

    const staff2 = await User.create({
      name: 'Mohan Singh',
      email: 'mohan@hostel.com',
      password: 'staff123',
      role: 'maintenance',
      contact: '9000000004'
    });

    const student1 = await User.create({
      name: 'Rahul Verma',
      email: 'rahul@hostel.com',
      password: 'student123',
      role: 'student',
      roomNumber: 'A-101',
      contact: '9000000005'
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'priya@hostel.com',
      password: 'student123',
      role: 'student',
      roomNumber: 'B-205',
      contact: '9000000006'
    });

    const student3 = await User.create({
      name: 'Amit Das',
      email: 'amit@hostel.com',
      password: 'student123',
      role: 'student',
      roomNumber: 'A-302',
      contact: '9000000007'
    });

    console.log('👤 Created users');

    // Create rooms
    const rooms = await Room.insertMany([
      { roomNumber: 'A-101', block: 'A', floor: 1, capacity: 2, occupants: [student1._id], status: 'occupied' },
      { roomNumber: 'A-102', block: 'A', floor: 1, capacity: 2, status: 'available' },
      { roomNumber: 'A-201', block: 'A', floor: 2, capacity: 3, status: 'available' },
      { roomNumber: 'A-302', block: 'A', floor: 3, capacity: 2, occupants: [student3._id], status: 'occupied' },
      { roomNumber: 'B-101', block: 'B', floor: 1, capacity: 2, status: 'maintenance' },
      { roomNumber: 'B-205', block: 'B', floor: 2, capacity: 2, occupants: [student2._id], status: 'occupied' },
    ]);
    console.log('🏠 Created rooms');

    // Create complaints
    const complaint1 = await Complaint.create({
      student: student1._id,
      roomNumber: 'A-101',
      category: 'electricity',
      description: 'Light in my room is flickering and sometimes goes off completely.',
      status: 'open',
      priority: 'high'
    });

    const complaint2 = await Complaint.create({
      student: student2._id,
      roomNumber: 'B-205',
      category: 'plumbing',
      description: 'Water leaking from bathroom tap, it does not close properly.',
      status: 'in_progress',
      priority: 'medium',
      assignedTo: staff1._id
    });

    const complaint3 = await Complaint.create({
      student: student1._id,
      roomNumber: 'A-101',
      category: 'internet',
      description: 'WiFi signal is very weak in my room. Cannot attend online classes.',
      status: 'resolved',
      priority: 'medium',
      assignedTo: staff2._id,
      resolvedAt: new Date()
    });

    const complaint4 = await Complaint.create({
      student: student3._id,
      roomNumber: 'A-302',
      category: 'room_issue',
      description: 'Window glass is broken. Cold air coming in at night.',
      status: 'open',
      priority: 'high'
    });

    const complaint5 = await Complaint.create({
      student: student2._id,
      roomNumber: 'B-205',
      category: 'electricity',
      description: 'Fan making loud noise and wobbling.',
      status: 'open',
      priority: 'low'
    });

    console.log('📋 Created complaints');

    // Create assignments for in-progress/resolved complaints
    await MaintenanceAssignment.create({
      complaint: complaint2._id,
      staff: staff1._id,
      assignedBy: warden._id,
      status: 'in_progress',
      notes: 'Check bathroom tap and fix washer'
    });

    await MaintenanceAssignment.create({
      complaint: complaint3._id,
      staff: staff2._id,
      assignedBy: warden._id,
      status: 'completed',
      notes: 'WiFi router replaced',
      completedAt: new Date()
    });

    console.log('🔧 Created assignments');

    console.log('\n========================================');
    console.log('✅ SEED DATA CREATED SUCCESSFULLY!');
    console.log('========================================');
    console.log('\n📧 Login Credentials:');
    console.log('─────────────────────');
    console.log('Admin:       admin@hostel.com    / admin123');
    console.log('Warden:      warden@hostel.com   / warden123');
    console.log('Staff 1:     raju@hostel.com     / staff123');
    console.log('Staff 2:     mohan@hostel.com    / staff123');
    console.log('Student 1:   rahul@hostel.com    / student123');
    console.log('Student 2:   priya@hostel.com    / student123');
    console.log('Student 3:   amit@hostel.com     / student123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
