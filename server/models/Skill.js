const mongoose = require('mongoose');

// each skill listing belongs to one user
const skillSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    enum: ['Programming', 'Design', 'Math', 'Language', 'Science', 'Music', 'Other'],
    default: 'Other'
  },
  // teach = i can teach this, learn = i want to learn this
  type: {
    type: String,
    enum: ['teach', 'learn'],
    required: true
  },
  creditsPerSession: {
    type: Number,
    default: 2
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Skill', skillSchema);
