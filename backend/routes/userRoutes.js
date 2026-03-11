const express = require('express');
const router = express.Router();
const { createUser, getUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/users
// @route   POST /api/users
// @access  Private/Admin
router.route('/')
  .post(protect, authorize('Admin'), createUser)
  .get(protect, authorize('Admin'), getUsers);

// @route   GET /api/users/:id
// @route   PUT /api/users/:id
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.route('/:id')
  .get(protect, authorize('Admin'), getUserById)
  .put(protect, authorize('Admin'), updateUser)
  .delete(protect, authorize('Admin'), deleteUser);

module.exports = router;
