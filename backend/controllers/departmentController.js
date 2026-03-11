const Department = require('../models/Department');
const User = require('../models/User');

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
const getDepartments = async (req, res) => {
  try {
    // Populate the 'manager' field (assignedDIM) to show their name/email
    const departments = await Department.find().populate('manager', 'name email role');
    res.status(200).json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a department
// @route   POST /api/departments
// @access  Private/Admin
const createDepartment = async (req, res) => {
  try {
    const { name, code, description, assignedDIM } = req.body;

    // Validate required inputs
    if (!name || !code) {
      return res.status(400).json({ message: 'Name and Code are required' });
    }

    // Check if department already exists by name or code
    const existingDepartment = await Department.findOne({
      $or: [{ name }, { code }],
    });

    if (existingDepartment) {
      return res.status(400).json({ message: 'Department name or code already exists' });
    }

    // Optional: Validate if the assigned user is actually a DIM
    if (assignedDIM) {
      const dimUser = await User.findById(assignedDIM);
      if (!dimUser || dimUser.role !== 'DIM') {
        return res.status(400).json({ message: 'Assigned User must exist and have the DIM role' });
      }
    }

    // Map `assignedDIM` to `manager` since that's what the schema expects
    const department = await Department.create({
      name,
      code,
      description,
      manager: assignedDIM || undefined,
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Private/Admin
const updateDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id;
    const { name, code, description, assignedDIM } = req.body;

    const department = await Department.findById(departmentId);

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Optional: Validate if the newly assigned user is actually a DIM
    if (assignedDIM) {
      const dimUser = await User.findById(assignedDIM);
      if (!dimUser || dimUser.role !== 'DIM') {
        return res.status(400).json({ message: 'Assigned User must exist and have the DIM role' });
      }
    }

    // Update fields
    const updatedDepartment = await Department.findByIdAndUpdate(
      departmentId,
      {
        name,
        code,
        description,
        manager: assignedDIM || undefined,
      },
      { new: true, runValidators: true } // Returns the updated document
    ).populate('manager', 'name email role');

    res.status(200).json(updatedDepartment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
const deleteDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id;

    const department = await Department.findById(departmentId);

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Optional: Prevent deletion if classrooms or users are still attached
    const attachedUsers = await User.countDocuments({ department: departmentId });
    if (attachedUsers > 0) {
       return res.status(400).json({ message: `Cannot delete: ${attachedUsers} users are currently attached to this department` });
    }

    await Department.findByIdAndDelete(departmentId);

    res.status(200).json({ message: 'Department removed successfully', id: departmentId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
