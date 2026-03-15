import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getGroups, createGroup, getGroupExpenses,
  addExpense, getBalances, deleteExpense
} from '../services/api';

const EXPENSE_CATEGORIES = ['Food', 'Rent', 'Utilities', 'Transport', 'Entertainment', 'Other'];

const Expenses = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('expenses'); // expenses | balances

  // create group form
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: '', description: '', memberEmails: '' });

  // add expense form
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    title: '', amount: '', paidBy: '', splitType: 'equal',
    category: 'Food', splits: []
  });

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    if (selectedGroup) {
      fetchExpenses(selectedGroup._id);
      fetchBalances(selectedGroup._id);
      // default paidBy to current user
      setExpenseForm(prev => ({ ...prev, paidBy: user._id }));
    }
  }, [selectedGroup]);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await getGroups();
      setGroups(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async (groupId) => {
    try {
      const res = await getGroupExpenses(groupId);
      setExpenses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBalances = async (groupId) => {
    try {
      const res = await getBalances(groupId);
      setBalances(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      // split emails by comma
      const memberEmails = groupForm.memberEmails
        .split(',')
        .map(e => e.trim())
        .filter(e => e.length > 0);

      const res = await createGroup({ ...groupForm, memberEmails });
      setGroups(prev => [...prev, res.data]);
      setShowCreateGroup(false);
      setGroupForm({ name: '', description: '', memberEmails: '' });
      setSelectedGroup(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating group');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const data = {
        title: expenseForm.title,
        amount: parseFloat(expenseForm.amount),
        paidBy: expenseForm.paidBy,
        splitType: expenseForm.splitType,
        category: expenseForm.category,
        splits: expenseForm.splits
      };

      await addExpense(selectedGroup._id, data);
      setShowExpenseForm(false);
      setExpenseForm({
        title: '', amount: '', paidBy: user._id,
        splitType: 'equal', category: 'Food', splits: []
      });
      fetchExpenses(selectedGroup._id);
      fetchBalances(selectedGroup._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding expense');
    }
  };

  const handleDeleteExpense = async (expId) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await deleteExpense(expId);
      fetchExpenses(selectedGroup._id);
      fetchBalances(selectedGroup._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting expense');
    }
  };

  // for unequal split: set custom amount for a member
  const handleSplitChange = (memberId, amount) => {
    const existing = expenseForm.splits.filter(s => s.user !== memberId);
    setExpenseForm({
      ...expenseForm,
      splits: [...existing, { user: memberId, amount: parseFloat(amount) || 0 }]
    });
  };

  const formatAmount = (n) => `₹${Math.abs(n).toFixed(2)}`;

  const getCategoryEmoji = (cat) => {
    const map = { Food: '🍕', Rent: '🏠', Utilities: '💡', Transport: '🚗', Entertainment: '🎬', Other: '📦' };
    return map[cat] || '📦';
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">💸 Expense Splitter</h1>
        <p className="text-slate-500 mt-1">Split bills fairly with your hostel friends and roommates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Groups list */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800">Your Groups</h2>
              <button
                onClick={() => setShowCreateGroup(!showCreateGroup)}
                className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
              >
                + New
              </button>
            </div>

            {showCreateGroup && (
              <form onSubmit={handleCreateGroup} className="mb-4 p-4 bg-indigo-50 rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-slate-800">Create Group</h3>
                <input
                  type="text"
                  value={groupForm.name}
                  onChange={e => setGroupForm({ ...groupForm, name: e.target.value })}
                  required placeholder="Group name (e.g. Room 204)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={groupForm.description}
                  onChange={e => setGroupForm({ ...groupForm, description: e.target.value })}
                  placeholder="Description (optional)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div>
                  <input
                    type="text"
                    value={groupForm.memberEmails}
                    onChange={e => setGroupForm({ ...groupForm, memberEmails: e.target.value })}
                    placeholder="Add members by email (comma separated)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-xs text-slate-400 mt-1">e.g. friend1@mail.com, friend2@mail.com</p>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium">
                    Create
                  </button>
                  <button type="button" onClick={() => setShowCreateGroup(false)} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <p className="text-slate-400 text-sm text-center py-4">Loading...</p>
            ) : groups.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-3xl mb-2">👥</p>
                <p className="text-sm">No groups yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {groups.map(g => (
                  <button
                    key={g._id}
                    onClick={() => setSelectedGroup(g)}
                    className={`w-full text-left p-3 rounded-xl transition-all ${selectedGroup?._id === g._id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    <p className="font-medium text-sm">{g.name}</p>
                    <p className={`text-xs mt-0.5 ${selectedGroup?._id === g._id ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {g.members?.length} members
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Group details */}
        <div className="lg:col-span-2">
          {!selectedGroup ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-400">
              <p className="text-4xl mb-3">👈</p>
              <p>Select a group to view expenses</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100">
              {/* group header */}
              <div className="p-5 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-bold text-slate-800 text-lg">{selectedGroup.name}</h2>
                    {selectedGroup.description && (
                      <p className="text-sm text-slate-500 mt-0.5">{selectedGroup.description}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {selectedGroup.members?.map(m => (
                        <span key={m._id} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          {m.name} {m._id === user._id ? '(you)' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowExpenseForm(!showExpenseForm)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 flex-shrink-0"
                  >
                    + Add Expense
                  </button>
                </div>
              </div>

              {/* add expense form */}
              {showExpenseForm && (
                <form onSubmit={handleAddExpense} className="p-5 bg-indigo-50 border-b border-indigo-100">
                  <h3 className="font-semibold text-slate-800 mb-4">Add Expense</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">What was it for? *</label>
                      <input
                        type="text"
                        value={expenseForm.title}
                        onChange={e => setExpenseForm({ ...expenseForm, title: e.target.value })}
                        required placeholder="e.g. Dinner at mess"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Amount (₹) *</label>
                      <input
                        type="number"
                        value={expenseForm.amount}
                        onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                        required placeholder="0.00" min="0" step="0.01"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Paid by</label>
                      <select
                        value={expenseForm.paidBy}
                        onChange={e => setExpenseForm({ ...expenseForm, paidBy: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {selectedGroup.members?.map(m => (
                          <option key={m._id} value={m._id}>
                            {m.name}{m._id === user._id ? ' (you)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                      <select
                        value={expenseForm.category}
                        onChange={e => setExpenseForm({ ...expenseForm, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Split Type</label>
                      <select
                        value={expenseForm.splitType}
                        onChange={e => setExpenseForm({ ...expenseForm, splitType: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        <option value="equal">Equal split</option>
                        <option value="unequal">Custom amounts</option>
                      </select>
                    </div>
                  </div>

                  {/* unequal split: enter each person's share */}
                  {expenseForm.splitType === 'unequal' && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-slate-600 mb-2">Enter each person's share:</p>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedGroup.members?.map(m => (
                          <div key={m._id} className="flex items-center gap-2">
                            <span className="text-xs text-slate-600 flex-1">{m.name}</span>
                            <input
                              type="number"
                              placeholder="₹0"
                              min="0" step="0.01"
                              onChange={e => handleSplitChange(m._id, e.target.value)}
                              className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 mt-4">
                    <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
                      Add Expense
                    </button>
                    <button type="button" onClick={() => setShowExpenseForm(false)} className="bg-slate-200 text-slate-700 px-5 py-2 rounded-lg text-sm">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* view toggle */}
              <div className="p-4 flex gap-2 border-b border-slate-100">
                <button
                  onClick={() => setView('expenses')}
                  className={`text-sm px-4 py-1.5 rounded-lg font-medium transition-all ${view === 'expenses' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Expenses
                </button>
                <button
                  onClick={() => setView('balances')}
                  className={`text-sm px-4 py-1.5 rounded-lg font-medium transition-all ${view === 'balances' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Balances
                </button>
              </div>

              {/* EXPENSES VIEW */}
              {view === 'expenses' && (
                <div className="p-4">
                  {expenses.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-3xl mb-2">💰</p>
                      <p className="text-sm">No expenses yet. Add one!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {expenses.map(exp => (
                        <div key={exp._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">
                              {getCategoryEmoji(exp.category)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-800">{exp.title}</p>
                              <p className="text-xs text-slate-400">
                                Paid by <span className="font-medium">{exp.paidBy?.name}</span> · {formatDate(exp.date)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm font-bold text-slate-800">{formatAmount(exp.amount)}</p>
                              <p className="text-xs text-slate-400">{exp.splitType} split</p>
                            </div>
                            {exp.paidBy?._id === user._id && (
                              <button
                                onClick={() => handleDeleteExpense(exp._id)}
                                className="text-slate-300 hover:text-red-400 text-sm"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* BALANCES VIEW */}
              {view === 'balances' && (
                <div className="p-4">
                  {balances.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm">No balances to show yet</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-slate-400 mb-4">
                        Positive = owed money · Negative = owes money
                      </p>
                      <div className="space-y-3">
                        {balances.map(b => {
                          const isYou = b.user._id === user._id;
                          const isOwed = b.balance > 0;
                          const isOwes = b.balance < 0;
                          return (
                            <div
                              key={b.user._id}
                              className={`flex items-center justify-between p-4 rounded-xl border ${isYou ? 'border-indigo-200 bg-indigo-50' : 'border-slate-100 bg-white'}`}
                            >
                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {b.user.name} {isYou && <span className="text-indigo-600 font-normal">(you)</span>}
                                </p>
                                <p className="text-xs text-slate-400">{b.user.department}</p>
                              </div>
                              <div className="text-right">
                                {b.balance === 0 ? (
                                  <p className="text-sm font-semibold text-slate-400">Settled up ✅</p>
                                ) : (
                                  <>
                                    <p className={`text-lg font-bold ${isOwed ? 'text-green-600' : 'text-red-600'}`}>
                                      {isOwed ? '+' : '-'}{formatAmount(b.balance)}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                      {isOwed ? 'is owed' : 'owes'}
                                    </p>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* total expenses summary */}
                      <div className="mt-4 p-4 bg-slate-50 rounded-xl">
                        <p className="text-sm text-slate-600">
                          Total group spending:{' '}
                          <span className="font-bold text-slate-800">
                            {formatAmount(expenses.reduce((sum, e) => sum + e.amount, 0))}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Expenses;
