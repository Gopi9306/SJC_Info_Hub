const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
    },
    subject: {
      type: String,
      trim: true,
    },
    file: {
      type: String, // URL to the file
    },
    link: {
      type: String, // External link if any
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    // The specific department this post targets (if type requires it)
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    // The specific classroom this post targets (if type requires it)
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
    },
    eventDate: {
      type: Date,
    },
    eventTime: {
      type: String,
    },
    location: {
      type: String,
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Active', 'Archived', 'Draft'],
      default: 'Active',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Post = mongoose.model('Post', postSchema);
module.exports = Post;
