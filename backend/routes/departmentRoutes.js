const express = require('express');
const router = express.Router();
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Base route: /api/departments

// Any authenticated user can view Departments
router.get('/', protect, getDepartments);

// Only Admins can modify the structural framework of the system
router.post('/', protect, authorize('Admin'), createDepartment);
router.put('/:id', protect, authorize('Admin'), updateDepartment);
router.delete('/:id', protect, authorize('Admin'), deleteDepartment);

module.exports = router;
