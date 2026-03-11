const Post = require('../models/Post');
const Category = require('../models/Category');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Helpers for permission checks based on Category Type
// A post is created under a category. The category's type dictates where it belongs.
const checkPostPermissions = async (user, categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) return { error: 'Category not found', status: 404 };

  if (user.role === 'Admin') return { category };

  if (user.role === 'COIM' && category.type === 'common') {
    return { category };
  }

  if (user.role === 'DIM' && category.type === 'department') {
    // DIM can only post to their own department categories
    if (category.department && category.department.equals(user.department)) {
      return { category };
    }
  }

  if (user.role === 'CLIM' && category.type === 'classroom') {
    // CLIM can only post to their own classroom categories
    if (category.classroom && category.classroom.equals(user.classroom)) {
      return { category };
    }
  }

  return { error: 'Not authorized to post under this category type', status: 403 };
};

// @desc    Get all posts based on user's authorized scope
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    let query = {};
    
    // Admins and COIM see all
    if (req.user.role === 'DIM') {
      query = {
        $or: [
          { department: null, classroom: null }, // common
          { department: req.user.department, classroom: null } // their department
        ]
      };
    } else if (req.user.role === 'CLIM' || req.user.role === 'Student') {
      query = {
        $or: [
          { department: null, classroom: null }, // common
          { department: req.user.department, classroom: null }, // their department
          { classroom: req.user.classroom } // their classroom
        ]
      };
    }

    const posts = await Post.find(query)
      .populate('category', 'name type')
      .populate('department', 'name code')
      .populate('classroom', 'name semester')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get common posts
// @route   GET /api/posts/common
// @access  Private
const getCommonPosts = async (req, res) => {
  try {
    const posts = await Post.find({ department: { $exists: false }, classroom: { $exists: false } }) // Depending on how we save, we can check for null or undefined
      .populate('category', 'name type')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });
      
    // Better way based on category mapping if we mapped department=null, classroom=null
    const alternativeQuery = { department: null, classroom: null };
    const commonPosts = await Post.find(alternativeQuery)
      .populate('category', 'name type')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json(commonPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get department posts
// @route   GET /api/posts/department/:departmentId
// @access  Private
const getDepartmentPosts = async (req, res) => {
  try {
    const { departmentId } = req.params;

    // Optional: Students can only view their own department posts
    if (req.user.role === 'Student' && req.user.department.toString() !== departmentId) {
       return res.status(403).json({ message: 'Not authorized to view another department\'s posts' });
    }

    const posts = await Post.find({ department: departmentId, classroom: null })
      .populate('category', 'name type')
      .populate('department', 'name code')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get classroom posts
// @route   GET /api/posts/classroom/:classroomId
// @access  Private
const getClassroomPosts = async (req, res) => {
  try {
    const { classroomId } = req.params;

    if (req.user.role === 'Student' && req.user.classroom.toString() !== classroomId) {
      return res.status(403).json({ message: 'Not authorized to view another classroom\'s posts' });
    }

    const posts = await Post.find({ classroom: classroomId })
      .populate('category', 'name type')
      .populate('classroom', 'name semester')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a post
// @route   POST /api/posts
// @access  Private (Staff only)
const createPost = async (req, res) => {
  try {
    const { title, description, subject, link, category, eventDate, eventTime, location, deadline, status } = req.body;
    const documentFile = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : undefined;

    if (!title || !category) {
      return res.status(400).json({ message: 'Title and category are required' });
    }

    // Role-based permission check to verify if they can post to this CATEGORY
    const check = await checkPostPermissions(req.user, category);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    // Assign structural inheritance from the category
    // A post directly inherits its scope from the category it belongs to.
    const department = check.category.type === 'common' ? null : check.category.department;
    const classroom = check.category.type === 'classroom' ? check.category.classroom : null;

    const post = await Post.create({
      title,
      description,
      subject,
      file: documentFile,
      link,
      category,
      department,
      classroom,
      eventDate,
      eventTime,
      location,
      deadline,
      status: status || 'Active',
      createdBy: req.user.id
    });

    // Notify target users automatically
    let targetUsers = [];
    if (check.category.type === 'common') {
       targetUsers = await User.find({ _id: { $ne: req.user.id } });
    } else if (check.category.type === 'department') {
       targetUsers = await User.find({ department, _id: { $ne: req.user.id } });
    } else if (check.category.type === 'classroom') {
       targetUsers = await User.find({ classroom, _id: { $ne: req.user.id } });
    }

    if (targetUsers.length > 0) {
       const notifications = targetUsers.map((u) => ({
         user: u._id,
         post: post._id,
         message: `New post: ${title}`,
       }));
       await Notification.insertMany(notifications);
    }

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Staff only)
const updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { title, description, subject, link, category, eventDate, eventTime, location, deadline, status } = req.body;
    const documentFile = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : undefined;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Verify ownership, Admin, or category authorization
    if (post.createdBy.toString() !== req.user.id && req.user.role !== 'Admin') {
       // Use checkPostPermissions to see if they are an authorized manager (COIM/DIM/CLIM) for this post's category
       const authCheck = await checkPostPermissions(req.user, post.category);
       if (authCheck.error) {
         return res.status(403).json({ message: 'Not authorized to edit this post' });
       }
    }

    // Check category permissions if category is being changed
    if (category && category !== post.category.toString()) {
       const check = await checkPostPermissions(req.user, category);
       if (check.error) {
         return res.status(check.status).json({ message: check.error });
       }
       post.department = check.category.type === 'common' ? null : check.category.department;
       post.classroom = check.category.type === 'classroom' ? check.category.classroom : null;
    }

    post.title = title || post.title;
    post.description = description || post.description;
    post.subject = subject !== undefined ? subject : post.subject;
    if (documentFile) post.file = documentFile;
    post.link = link !== undefined ? link : post.link;
    post.category = category || post.category;
    post.eventDate = eventDate !== undefined ? eventDate : post.eventDate;
    post.eventTime = eventTime !== undefined ? eventTime : post.eventTime;
    post.location = location !== undefined ? location : post.location;
    post.deadline = deadline !== undefined ? deadline : post.deadline;
    post.status = status || post.status;

    const updatedPost = await post.save();

    res.status(200).json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Staff only)
const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Verify ownership, Admin, or category authorization
    if (post.createdBy.toString() !== req.user.id && req.user.role !== 'Admin') {
       const authCheck = await checkPostPermissions(req.user, post.category);
       if (authCheck.error) {
         return res.status(403).json({ message: 'Not authorized to delete this post' });
       }
    }

    await Post.findByIdAndDelete(postId);

    res.status(200).json({ message: 'Post removed successfully', id: postId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPosts,
  getCommonPosts,
  getDepartmentPosts,
  getClassroomPosts,
  createPost,
  updatePost,
  deletePost,
};
