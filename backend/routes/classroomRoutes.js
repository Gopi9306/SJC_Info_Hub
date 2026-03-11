const express = require('express');
const router = express.Router();
const {
  getClassrooms,
  createClassroom,
  updateClassroom,
  deleteClassroom,
} = require('../controllers/classroomController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getClassrooms);

router.post('/', protect, authorize('Admin'), createClassroom);
router.put('/:id', protect, authorize('Admin'), updateClassroom);
router.delete('/:id', protect, authorize('Admin'), deleteClassroom);

module.exports = router;
