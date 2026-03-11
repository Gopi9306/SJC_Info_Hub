const Category = require('../models/Category');

// Helper to check permissions based on user role
const canManageCategory = (user, type, departmentId, classroomId) => {
  if (user.role === 'Admin') return true;
  
  if (user.role === 'COIM' && type === 'common') return true;
  
  if (user.role === 'DIM' && type === 'department') {
    // A DIM should ideally only manage their own department, 
    // but assuming role authorization permits them to manage department-level categories.
    // If you need strict binding, check if user.department.equals(departmentId)
    return true; 
  }
  
  if (user.role === 'CLIM' && type === 'classroom') {
     // Similarly, a CLIM should ideally manage only their classroom
     return true;
  }
  
  return false;
};

// @desc    Get all categories based on user's access level
// @route   GET /api/categories
// @access  Private
const getCategories = async (req, res) => {
  try {
    let query = {};
    
      // For non-Admin roles we need to verify if they have access to specific common groups.
      // If `allowedStaff` has items, the staff must be in it. (Assuming Admin bypasses or we include Admin in allowedStaff config. Let's let Admin bypass entirely but for COIM, DIM, CLIM they should be explicitly allowed).
      
      let commonFilter = { type: 'common' };
      if (req.user.role === 'Student') {
         commonFilter = { type: 'common', targetStudents: true };
      } else if (req.user.role !== 'Admin') {
         commonFilter = { 
            type: 'common', 
            $or: [
               { allowedStaff: { $exists: false } },
               { allowedStaff: { $size: 0 } },
               { allowedStaff: req.user._id }
            ]
         };
      }

      if (req.user.role === 'Admin' || req.user.role === 'COIM') {
         query = {
            $or: [
               commonFilter,
               { type: { $in: ['department', 'classroom'] } } // Admins/COIMs see other stuff assuming default
            ]
         };
      } else if (req.user.role === 'DIM') {
         query = { 
           $or: [
             commonFilter,
             { type: 'department', department: req.user.department } 
           ]
         };
      } else if (req.user.role === 'CLIM') {
         query = {
           $or: [
             commonFilter,
             { type: 'department', department: req.user.department },
             { type: 'classroom', classroom: req.user.classroom }
           ]
         };
      } else if (req.user.role === 'Student') {
         query = {
           $and: [
             {
               $or: [
                 commonFilter,
                 { type: 'department', department: req.user.department },
                 { type: 'classroom', classroom: req.user.classroom }
               ]
             },
             {
               $or: [
                 { shift: 'Both' },
                 { shift: { $exists: false } },
                 { shift: req.user.shift || 'Both' }
               ]
             }
           ]
         };
      }

    const categories = await Category.find(query)
      .populate('department', 'name code')
      .populate('classroom', 'name semester')
      .populate('createdBy', 'name role')
      .lean();

    const Post = require('../models/Post');
    
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const postCount = await Post.countDocuments({ category: category._id });
        return { ...category, postCount };
      })
    );

    res.status(200).json(categoriesWithCount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get category by ID
// @route   GET /api/categories/:id
// @access  Private
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('department', 'name code')
      .populate('classroom', 'name semester')
      .populate('createdBy', 'name role')
      .lean();

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private (Admin, COIM, DIM, CLIM)
const createCategory = async (req, res) => {
  try {
    const { name, description, type, department, classroom, shift } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }

    // Role-based permission check
    if (!canManageCategory(req.user, type, department, classroom)) {
      return res.status(403).json({ message: `Not authorized to create a '${type}' category` });
    }

    // Validation for structural requirements
    if (type === 'department' && !department) {
       return res.status(400).json({ message: 'Department is required for department-level categories' });
    }
    if (type === 'classroom' && (!department || !classroom)) {
       return res.status(400).json({ message: 'Both Department and Classroom are required for classroom-level categories' });
    }

    const category = await Category.create({
      name,
      description,
      type,
      targetStudents: req.body.targetStudents !== undefined ? req.body.targetStudents : true,
      allowedStaff: req.body.allowedStaff || [],
      department: type !== 'common' ? department : undefined,
      classroom: type === 'classroom' ? classroom : undefined,
      shift: shift || 'Both',
      createdBy: req.user.id
    });

    res.status(201).json(category);
  } catch (error) {
    // Handle uniqueness error correctly
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category name already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private (Admin, COIM, DIM, CLIM)
const updateCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name, description, department, classroom, shift } = req.body;

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Role-based permission check against the CURRENT type
    if (!canManageCategory(req.user, category.type, category.department, category.classroom)) {
      return res.status(403).json({ message: `Not authorized to update this '${category.type}' category` });
    }

    // Update (Prevent changing the 'type' directly once created for safety)
    category.name = name || category.name;
    category.description = description !== undefined ? description : category.description;
    if (shift) category.shift = shift;
    
    // Only allow changing structural refs if an Admin does it or if it stays within permissions
    if (req.user.role === 'Admin') {
       if (department && category.type !== 'common') category.department = department;
       if (classroom && category.type === 'classroom') category.classroom = classroom;
    }

    const updatedCategory = await category.save();

    res.status(200).json(updatedCategory);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category name already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (Admin, COIM, DIM, CLIM)
const deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Role-based permission check
    if (!canManageCategory(req.user, category.type, category.department, category.classroom)) {
      return res.status(403).json({ message: `Not authorized to delete this '${category.type}' category` });
    }

    // Note: If you want to prevent deleting a category that has active posts, check the Post model here.

    await Category.findByIdAndDelete(categoryId);

    res.status(200).json({ message: 'Category removed successfully', id: categoryId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
