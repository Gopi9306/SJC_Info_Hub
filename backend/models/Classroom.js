const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      // e.g., "CSE-A", "MECH-B"
    },
    semester: {
      type: Number,
      required: true,
      // e.g., 1, 2, 3, 4, 5, 6, 7, 8
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    // Reference to Classroom Information Manager (CLIM)
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a classroom name is unique within a specific department
classroomSchema.index({ name: 1, department: 1 }, { unique: true });

const Classroom = mongoose.model('Classroom', classroomSchema);
module.exports = Classroom;
