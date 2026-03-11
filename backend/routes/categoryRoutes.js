const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Ensure that Students cannot accidentally access mutating category routes
// The business logic handling 'which' staff member can do 'what' type of category
// is elegantly handled inside the Controller using the `canManageCategory` helper function.

// GET: All authenticated users (Admin, COIM, DIM, CLIM, Student) can FETCH categories
// The controller will automatically filter WHAT they can see based on their role
router.get('/', protect, getCategories);
router.get('/:id', protect, getCategoryById);

// POST, PUT, DELETE: Only Staff members are allowed to attempt these actions
// The controller will further reject them if a DIM tries to make a 'common' category, etc.
const STAFF_ROLES = ['Admin', 'COIM', 'DIM', 'CLIM'];

router.post('/', protect, authorize(...STAFF_ROLES), createCategory);
router.put('/:id', protect, authorize(...STAFF_ROLES), updateCategory);
router.delete('/:id', protect, authorize(...STAFF_ROLES), deleteCategory);

module.exports = router;
