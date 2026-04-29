const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false  // Don't return password in queries by default
  },
  role: {
    type: String,
    enum: ['student', 'warden', 'maintenance', 'admin'],
    default: 'student'
  },
  roomNumber: {
    type: String,
    default: null
  },
  contact: {
    type: String,
    default: null
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt automatically
});

// Hash password before saving to database
userSchema.pre('save', async function() {
  // Only hash if password is new or modified
  if (!this.isModified('password')) return;
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
