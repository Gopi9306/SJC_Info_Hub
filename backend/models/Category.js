const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      // e.g., "Academic", "Extracurricular", "Exam", "Placement"
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['common', 'department', 'classroom'],
      required: true,
      default: 'common',
    },
    targetStudents: {
      type: Boolean,
      default: true,
    },
    shift: {
      type: String,
      enum: ['Shift I', 'Shift II', 'Both'],
      default: 'Both',
    },
    allowedStaff: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Category = mongoose.model('Category', categorySchema);
module.exports = Category;
