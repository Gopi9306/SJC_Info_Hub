const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginStaff,
  loginStudent,
  getMe,
  toggleReminder
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes for authentication
router.post('/staff-login', loginStaff);
router.post('/student-login', loginStudent);

// Protected routes (Only Admins can register new staff/students globally via API)
// Assuming registration relies on an initial setup or strict control
router.post('/register', protect, authorize('Admin'), registerUser);

// Get current logged-in user details (Accessible by any logged-in user)
router.get('/me', protect, getMe);

// Toggle storing a reminder for a specific event
router.put('/reminders/:id', protect, toggleReminder);

module.exports = router;
