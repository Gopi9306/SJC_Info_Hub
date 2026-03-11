const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true, 
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['Admin', 'COIM', 'DIM', 'CLIM', 'Student'],
      required: true,
    },
    // Required for non-student roles
    password: {
      type: String,
    },
    phone: {
      type: String,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    // Specific to Students
    registerNumber: {
      type: String,
      unique: true,
      sparse: true, // Only unique if it exists
      trim: true,
    },
    dob: {
      type: Date,
    },
    shift: {
      type: String,
      enum: ['Shift I', 'Shift II'],
    },
    admissionYear: {
      type: Number,
    },
    address: {
      type: String,
    },
    // Relations
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
    },
    savedReminders: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
    }],
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);
module.exports = User;
