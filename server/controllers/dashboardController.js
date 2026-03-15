const Subject = require('../models/Subject');
const Assignment = require('../models/Assignment');
const SessionRequest = require('../models/SessionRequest');
const Expense = require('../models/Expense');
const User = require('../models/User');

// GET /api/dashboard - aggregated dashboard data
const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();

    // upcoming assignments (not completed, due in next 7 days)
    const upcomingAssignments = await Assignment.find({
      user: userId,
      isCompleted: false,
      dueDate: { $gte: today }
    })
      .populate('subject', 'name')
      .sort({ dueDate: 1 })
      .limit(5);

    // attendance warnings (subjects below 75%)
    const subjects = await Subject.find({ user: userId });
    const attendanceWarnings = subjects.filter(s => {
      if (s.totalClasses === 0) return false;
      const pct = (s.attendedClasses / s.totalClasses) * 100;
      return pct < 75;
    });

    // pending sessions
    const pendingSessions = await SessionRequest.find({
      $or: [{ requester: userId }, { teacher: userId }],
      status: 'pending'
    })
      .populate('requester', 'name')
      .populate('teacher', 'name')
      .populate('skill', 'title')
      .limit(5);

    // credit balance
    const user = await User.findById(userId).select('credits name');

    // recent expenses (last 5)
    const recentExpenses = await Expense.find({
      'splits.user': userId
    })
      .populate('paidBy', 'name')
      .sort({ date: -1 })
      .limit(5);

    // upcoming exams in next 30 days
    const upcomingExams = await Subject.find({
      user: userId,
      examDate: {
        $gte: today,
        $lte: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
      }
    }).sort({ examDate: 1 });

    res.json({
      credits: user.credits,
      upcomingAssignments,
      attendanceWarnings,
      pendingSessions,
      recentExpenses,
      upcomingExams,
      totalSubjects: subjects.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard data', error: error.message });
  }
};

module.exports = { getDashboardData };
