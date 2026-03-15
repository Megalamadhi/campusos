const Subject = require('../models/Subject');
const Assignment = require('../models/Assignment');

// --- SUBJECTS ---

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects' });
  }
};

const addSubject = async (req, res) => {
  try {
    const { name, code, semester, examDate, maxInternalMarks } = req.body;
    
    const subject = await Subject.create({
      user: req.user._id,
      name,
      code,
      semester,
      examDate,
      maxInternalMarks: maxInternalMarks || 30
    });

    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Error adding subject', error: error.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    // update only the fields that were sent
    Object.assign(subject, req.body);
    await subject.save();

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Error updating subject' });
  }
};

const deleteSubject = async (req, res) => {
  try {
    await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subject' });
  }
};

// update attendance - just increment total and/or attended
const markAttendance = async (req, res) => {
  try {
    const { attended } = req.body; // true = present, false = absent
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    subject.totalClasses += 1;
    if (attended) subject.attendedClasses += 1;

    await subject.save();
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Error marking attendance' });
  }
};

// --- ASSIGNMENTS ---

const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ user: req.user._id })
      .populate('subject', 'name')
      .sort({ dueDate: 1 }); // sort by due date ascending
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching assignments' });
  }
};

const addAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, subject, priority } = req.body;

    const assignment = await Assignment.create({
      user: req.user._id,
      title,
      description,
      dueDate,
      subject: subject || null,
      priority: priority || 'medium'
    });

    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Error adding assignment', error: error.message });
  }
};

const toggleAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, user: req.user._id });
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    assignment.isCompleted = !assignment.isCompleted;
    await assignment.save();
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating assignment' });
  }
};

const deleteAssignment = async (req, res) => {
  try {
    await Assignment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Assignment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting assignment' });
  }
};

module.exports = {
  getSubjects, addSubject, updateSubject, deleteSubject, markAttendance,
  getAssignments, addAssignment, toggleAssignment, deleteAssignment
};
