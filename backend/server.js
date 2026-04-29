const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cron = require('node-cron');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/schedules', require('./routes/scheduleRoutes'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Hostel Management API is running' });
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Setup Maintenance Cron Job (Runs every day at midnight)
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('⏳ Running scheduled maintenance check...');
    const MaintenanceSchedule = require('./models/MaintenanceSchedule');
    const MaintenanceAssignment = require('./models/MaintenanceAssignment');
    const Complaint = require('./models/Complaint');
    
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const dueSchedules = await MaintenanceSchedule.find({
      isActive: true,
      nextDueDate: { $lte: today }
    });

    for (let schedule of dueSchedules) {
      // 1. Create a System Complaint
      const newComplaint = await Complaint.create({
        student: schedule.createdBy,
        roomNumber: 'Campus',
        category: 'other',
        description: `[SCHEDULED TASK] ${schedule.title} - ${schedule.description}`,
        priority: 'medium'
      });

      // 2. Assign the Task
      await MaintenanceAssignment.create({
        complaint: newComplaint._id,
        staff: schedule.assignedTo,
        assignedBy: schedule.createdBy,
        status: 'assigned'
      });

      // 3. Update the Next Due Date
      const nextDate = new Date();
      if (schedule.frequency === 'daily') nextDate.setDate(nextDate.getDate() + 1);
      else if (schedule.frequency === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
      else if (schedule.frequency === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
      else schedule.isActive = false; // 'once'

      schedule.nextDueDate = schedule.isActive ? nextDate : schedule.nextDueDate;
      await schedule.save();
    }
  } catch (error) {
    console.error('Error in maintenance cron job:', error);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
});
