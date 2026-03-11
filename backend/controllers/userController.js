const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Department = require('../models/Department');
const Classroom = require('../models/Classroom');

// @desc    Register a generic user across roles handling specific backend rules natively. 
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { 
      name, role, email, phone, gender,
      username, password, 
      registerNumber, dob, shift, admissionYear, address,
      department, classroom
    } = req.body;

    if (!name || !role) {
      return res.status(400).json({ message: 'Name and role are strictly required fields.' });
    }

    let hashedPassword;

    if (role === 'Student') {
      if (!registerNumber || !dob) {
        return res.status(400).json({ message: 'Register Number and DOB are required for students' });
      }
      const studentExists = await User.findOne({ registerNumber });
      if (studentExists) {
        return res.status(400).json({ message: 'Student with this register number already exists' });
      }
    } else {
      // Staff roles require username and password
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required for staff members' });
      }
      const staffExists = await User.findOne({ username });
      if (staffExists) {
        return res.status(400).json({ message: 'User with this username already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }
    
    // Optional check for generic emails to not overlap uniquely if not sparse mapping handled perfectly natively on DB
    if (email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }
    }

    const userData = {
      name,
      role,
      email: email ? email.toLowerCase() : undefined,
      phone: phone || undefined,
      gender: gender || undefined,
      username: username || undefined,
      password: hashedPassword || undefined,
      registerNumber: registerNumber || undefined,
      dob: dob ? new Date(dob) : undefined,
      shift: shift || undefined,
      admissionYear: admissionYear || undefined,
      address: address || undefined,
      department: department || undefined,
      classroom: classroom || undefined,
    };

    const user = await User.create(userData);

    res.status(201).json(user);
    
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .populate('department', 'name')
      .populate('classroom', 'name')
      .select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      const { 
        name, role, email, phone, gender,
        username,
        registerNumber, dob, shift, admissionYear, address,
        department, classroom, password
      } = req.body;

      user.name = name || user.name;
      user.role = role || user.role;
      if (email !== undefined) user.email = email ? email.toLowerCase() : undefined;
      if (phone !== undefined) user.phone = phone || undefined;
      if (gender !== undefined) user.gender = gender || undefined;
      if (username !== undefined) user.username = username || undefined;
      if (registerNumber !== undefined) user.registerNumber = registerNumber || undefined;
      if (dob !== undefined) user.dob = dob ? new Date(dob) : undefined;
      if (shift !== undefined) user.shift = shift || undefined;
      if (admissionYear !== undefined) user.admissionYear = admissionYear || undefined;
      if (address !== undefined) user.address = address || undefined;
      if (department !== undefined) user.department = department || undefined;
      if (classroom !== undefined) user.classroom = classroom || undefined;

      if (password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await user.deleteOne();
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
};
