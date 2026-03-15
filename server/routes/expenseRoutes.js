const express = require('express');
const router = express.Router();
const {
  getGroups, createGroup, getGroupExpenses,
  addExpense, getBalances, deleteExpense
} = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

router.get('/groups', protect, getGroups);
router.post('/groups', protect, createGroup);
router.get('/groups/:id/expenses', protect, getGroupExpenses);
router.post('/groups/:id/expenses', protect, addExpense);
router.get('/groups/:id/balances', protect, getBalances);
router.delete('/:expenseId', protect, deleteExpense);

module.exports = router;
