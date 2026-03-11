const express = require('express');
const router = express.Router();
const {
  getPosts,
  getCommonPosts,
  getDepartmentPosts,
  getClassroomPosts,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');

const { protect, authorize } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure native uploads directory exists in local scope for DB references
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    // Generate secure timestamps and scrub whitespace from original doc names
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB boundary lock
});

const STAFF_ROLES = ['Admin', 'COIM', 'DIM', 'CLIM'];

// --- GET Routes (Open to all authenticated users; scoping happens in controllers) ---

// Get all posts a user is allowed to see (Aggregated Feed)
router.get('/', protect, getPosts);

// Get explicitly common category posts
router.get('/common', protect, getCommonPosts);

// Get explicitly department category posts (Scoping prevents students from seeing other depts)
router.get('/department/:departmentId', protect, getDepartmentPosts);

// Get explicitly classroom category posts (Scoping prevents students from seeing other classrooms)
router.get('/classroom/:classroomId', protect, getClassroomPosts);

// --- Mutation Routes (Restricted strictly to staff members) ---

// The controller verifies if they are attempting to mutate a category level they aren't authorized for
router.post('/', protect, authorize(...STAFF_ROLES), upload.single('document'), createPost);
router.put('/:id', protect, authorize(...STAFF_ROLES), upload.single('document'), updatePost);
router.delete('/:id', protect, authorize(...STAFF_ROLES), deletePost);

module.exports = router;
