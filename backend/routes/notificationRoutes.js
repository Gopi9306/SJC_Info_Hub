const express = require('express');
const router = express.Router();

const {
  getNotifications,
  markAsRead,
} = require('../controllers/notificationController');

const { protect } = require('../middleware/authMiddleware');

// Route protections
// Every student and staff member requires access to their own notifications
router.get('/', protect, getNotifications);
router.put('/:id/read', protect, markAsRead);

module.exports = router;
