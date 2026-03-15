const ExpenseGroup = require('../models/ExpenseGroup');
const Expense = require('../models/Expense');
const User = require('../models/User');

// GET /api/expenses/groups
const getGroups = async (req, res) => {
  try {
    const groups = await ExpenseGroup.find({ members: req.user._id })
      .populate('members', 'name email department')
      .populate('createdBy', 'name');
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching groups' });
  }
};

// POST /api/expenses/groups
const createGroup = async (req, res) => {
  try {
    const { name, description, memberEmails } = req.body;

    // find users by email
    let memberIds = [req.user._id];
    if (memberEmails && memberEmails.length > 0) {
      const users = await User.find({ email: { $in: memberEmails } });
      const ids = users.map(u => u._id.toString());
      memberIds = [...new Set([...memberIds.map(id => id.toString()), ...ids])];
    }

    const group = await ExpenseGroup.create({
      name,
      description,
      createdBy: req.user._id,
      members: memberIds
    });

    await group.populate('members', 'name email department');
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Error creating group', error: error.message });
  }
};

// GET /api/expenses/groups/:id/expenses
const getGroupExpenses = async (req, res) => {
  try {
    const group = await ExpenseGroup.findOne({
      _id: req.params.id,
      members: req.user._id
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const expenses = await Expense.find({ group: req.params.id })
      .populate('paidBy', 'name email')
      .populate('splits.user', 'name email')
      .sort({ date: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching expenses' });
  }
};

// POST /api/expenses/groups/:id/expenses
const addExpense = async (req, res) => {
  try {
    const { title, amount, paidBy, splitType, splits, category } = req.body;

    const group = await ExpenseGroup.findOne({
      _id: req.params.id,
      members: req.user._id
    }).populate('members');

    if (!group) return res.status(404).json({ message: 'Group not found' });

    let finalSplits = [];

    if (splitType === 'equal') {
      // divide equally among all members
      const splitAmount = amount / group.members.length;
      finalSplits = group.members.map(member => ({
        user: member._id,
        amount: parseFloat(splitAmount.toFixed(2))
      }));
    } else {
      // use the custom splits provided
      finalSplits = splits;
    }

    const expense = await Expense.create({
      group: req.params.id,
      title,
      amount,
      paidBy,
      splitType,
      splits: finalSplits,
      category: category || 'Other'
    });

    await expense.populate(['paidBy', 'splits.user']);
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Error adding expense', error: error.message });
  }
};

// GET /api/expenses/groups/:id/balances
// calculates who owes whom in the group
const getBalances = async (req, res) => {
  try {
    const group = await ExpenseGroup.findOne({
      _id: req.params.id,
      members: req.user._id
    }).populate('members', 'name email');

    if (!group) return res.status(404).json({ message: 'Group not found' });

    const expenses = await Expense.find({ group: req.params.id })
      .populate('paidBy', 'name email')
      .populate('splits.user', 'name email');

    // build a balance map for each member
    // positive = they are owed money, negative = they owe money
    const balanceMap = {};
    group.members.forEach(m => {
      balanceMap[m._id.toString()] = { user: m, balance: 0 };
    });

    expenses.forEach(expense => {
      const payerId = expense.paidBy._id.toString();
      
      expense.splits.forEach(split => {
        const splitUserId = split.user._id.toString();
        if (splitUserId !== payerId) {
          // payer is owed this amount
          if (balanceMap[payerId]) balanceMap[payerId].balance += split.amount;
          // split user owes this amount
          if (balanceMap[splitUserId]) balanceMap[splitUserId].balance -= split.amount;
        }
      });
    });

    res.json(Object.values(balanceMap));
  } catch (error) {
    res.status(500).json({ message: 'Error calculating balances', error: error.message });
  }
};

// DELETE /api/expenses/:expenseId
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.expenseId);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    // only person who added it can delete
    if (expense.paidBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting expense' });
  }
};

module.exports = {
  getGroups, createGroup, getGroupExpenses,
  addExpense, getBalances, deleteExpense
};
