const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    default: ''
  },
  totalClasses: {
    type: Number,
    default: 0
  },
  attendedClasses: {
    type: Number,
    default: 0
  },
  // internal marks (usually 3 internals in indian colleges)
  internal1: {
    type: Number,
    default: 0
  },
  internal2: {
    type: Number,
    default: 0
  },
  internal3: {
    type: Number,
    default: 0
  },
  maxInternalMarks: {
    type: Number,
    default: 30
  },
  examDate: {
    type: Date
  },
  semester: {
    type: Number,
    default: 1
  }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
