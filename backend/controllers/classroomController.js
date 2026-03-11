const Classroom = require('../models/Classroom');
const Department = require('../models/Department');
const User = require('../models/User');

// @desc    Get all classrooms
// @route   GET /api/classrooms
// @access  Private
const getClassrooms = async (req, res) => {
  try {
    const classrooms = await Classroom.find()
      .populate('department', 'name code')
      .populate('manager', 'name email role');
    res.status(200).json(classrooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a classroom
// @route   POST /api/classrooms
// @access  Private/Admin
const createClassroom = async (req, res) => {
  try {
    const { name, department, semester, assignedCLIM } = req.body;

    if (!name || !department || !semester) {
      return res.status(400).json({ message: 'Name, department, and semester are required' });
    }

    // Verify department exists
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check uniqueness (Classroom name within a single department should be unique)
    const existingClassroom = await Classroom.findOne({ name, department });
    if (existingClassroom) {
      return res.status(400).json({ message: 'Classroom name already exists within this department' });
    }

    // Verify assignedCLIM is a CLIM user
    if (assignedCLIM) {
      const climUser = await User.findById(assignedCLIM);
      if (!climUser || climUser.role !== 'CLIM') {
        return res.status(400).json({ message: 'Assigned user must exist and have the CLIM role' });
      }
    }

    const classroom = await Classroom.create({
      name,
      department,
      semester,
      manager: assignedCLIM || undefined,
    });

    res.status(201).json(classroom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a classroom
// @route   PUT /api/classrooms/:id
// @access  Private/Admin
const updateClassroom = async (req, res) => {
  try {
    const classroomId = req.params.id;
    const { name, department, semester, assignedCLIM } = req.body;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Verify assignedCLIM is a CLIM user
    if (assignedCLIM) {
      const climUser = await User.findById(assignedCLIM);
      if (!climUser || climUser.role !== 'CLIM') {
        return res.status(400).json({ message: 'Assigned user must exist and have the CLIM role' });
      }
    }

    const updatedClassroom = await Classroom.findByIdAndUpdate(
      classroomId,
      {
        name,
        department,
        semester,
        manager: assignedCLIM || undefined,
      },
      { new: true, runValidators: true }
    )
      .populate('department', 'name code')
      .populate('manager', 'name email role');

    res.status(200).json(updatedClassroom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a classroom
// @route   DELETE /api/classrooms/:id
// @access  Private/Admin
const deleteClassroom = async (req, res) => {
  try {
    const classroomId = req.params.id;

    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found' });
    }

    // Optional: Protect deletion if students are attached to this classroom
    const attachedStudents = await User.countDocuments({ classroom: classroomId });
    if (attachedStudents > 0) {
      return res.status(400).json({ message: `Cannot delete: ${attachedStudents} users/students are attached to this classroom` });
    }

    await Classroom.findByIdAndDelete(classroomId);

    res.status(200).json({ message: 'Classroom removed successfully', id: classroomId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getClassrooms,
  createClassroom,
  updateClassroom,
  deleteClassroom,
};
