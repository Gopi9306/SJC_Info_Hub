const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user (Staff or Student)
// @route   POST /api/auth/register
// @access  Private/Admin
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, registerNumber, dob, department, classroom } = req.body;

    if (!name || !role) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    // Check if user already exists based on Role
    if (role === 'Student') {
      if (!registerNumber || !dob) {
        return res.status(400).json({ message: 'Register Number and DOB are required for students' });
      }
      const studentExists = await User.findOne({ registerNumber });
      if (studentExists) {
        return res.status(400).json({ message: 'Student with this register number already exists' });
      }
    } else {
      // Staff roles require email and password
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required for staff members' });
      }
      const staffExists = await User.findOne({ email });
      if (staffExists) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }
    }

    // Hash password if standard user
    let hashedPassword = undefined;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    // Create user
    const user = await User.create({
      name,
      email: email ? email.toLowerCase() : undefined,
      password: hashedPassword,
      role,
      registerNumber,
      dob,
      department,
      classroom
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        registerNumber: user.registerNumber,
        department: user.department,
        classroom: user.classroom,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a staff member (Admin, COIM, DIM, CLIM)
// @route   POST /api/auth/staff-login
// @access  Public
const loginStaff = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Please add an username and password' });
    }

    // Check for user username (fallback to email to support seeded Admin accounts smoothly)
    const user = await User.findOne({ 
      $or: [{ username: username }, { email: username.toLowerCase() }] 
    });

    if (user && user.role !== 'Student') {
      // Compare passwords
      const isMatch = await bcrypt.compare(password, user.password);
      
      if (isMatch) {
         return res.json({
          _id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role,
          token: generateToken(user._id),
        });
      }
    }

     res.status(401).json({ message: 'Invalid credentials or user access' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a student
// @route   POST /api/auth/student-login
// @access  Public
const loginStudent = async (req, res) => {
  try {
    const { registerNumber, dob } = req.body;

    // Validate inputs
    if (!registerNumber || !dob) {
      return res.status(400).json({ message: 'Register Number and DOB are required' });
    }
    
    // Check for user register number case-insensitively
    const user = await User.findOne({ 
       registerNumber: { $regex: new RegExp(`^${registerNumber}$`, 'i') } 
    });

    if (user && user.role === 'Student') {
      // Safely parse both Dates using UTC matching to extract pure YYYY-MM-DD strings format
      const inputDateStr = new Date(dob).toISOString().split('T')[0];
      const userDateStr = new Date(user.dob).toISOString().split('T')[0];
      
      if (inputDateStr === userDateStr) {
         return res.json({
          _id: user.id,
          name: user.name,
          role: user.role,
          registerNumber: user.registerNumber,
          department: user.department,
          classroom: user.classroom,
          token: generateToken(user._id),
        });
      }
    }

    res.status(401).json({ message: 'Invalid Register Number or DOB' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.status(200).json(req.user);
};

// @desc    Toggle saving a reminder to a user's calendar profile
// @route   PUT /api/auth/reminders/:id
// @access  Private
const toggleReminder = async (req, res) => {
  try {
    const postId = req.params.id;
    const user = await User.findById(req.user._id);
    
    // Check if the reminder is already saved
    const index = user.savedReminders.indexOf(postId);
    if (index === -1) {
       user.savedReminders.push(postId); // Save it
    } else {
       user.savedReminders.splice(index, 1); // Unsave it
    }
    
    await user.save();
    res.status(200).json(user.savedReminders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginStaff,
  loginStudent,
  getMe,
  toggleReminder
};
