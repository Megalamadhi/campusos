const express = require('express');
const router = express.Router();
const {
  getSubjects, addSubject, updateSubject, deleteSubject, markAttendance,
  getAssignments, addAssignment, toggleAssignment, deleteAssignment
} = require('../controllers/plannerController');
const { protect } = require('../middleware/authMiddleware');

// subject routes
router.get('/subjects', protect, getSubjects);
router.post('/subjects', protect, addSubject);
router.put('/subjects/:id', protect, updateSubject);
router.delete('/subjects/:id', protect, deleteSubject);
router.post('/subjects/:id/attendance', protect, markAttendance);

// assignment routes
router.get('/assignments', protect, getAssignments);
router.post('/assignments', protect, addAssignment);
router.put('/assignments/:id/toggle', protect, toggleAssignment);
router.delete('/assignments/:id', protect, deleteAssignment);

module.exports = router;
