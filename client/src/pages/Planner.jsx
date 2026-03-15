import { useState, useEffect } from 'react';
import {
  getSubjects, addSubject, updateSubject, deleteSubject, markAttendance,
  getAssignments, addAssignment, toggleAssignment, deleteAssignment
} from '../services/api';

const Planner = () => {
  const [tab, setTab] = useState('subjects'); // subjects | assignments
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  // subject form
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [newSubject, setNewSubject] = useState({
    name: '', code: '', semester: 1, examDate: '', maxInternalMarks: 30
  });

  // assignment form
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '', description: '', dueDate: '', subject: '', priority: 'medium'
  });

  // editing internals inline
  const [editingMarks, setEditingMarks] = useState(null);
  const [marksData, setMarksData] = useState({});

  useEffect(() => {
    fetchSubjects();
    fetchAssignments();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await getSubjects();
      setSubjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await getAssignments();
      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await addSubject(newSubject);
      setShowSubjectForm(false);
      setNewSubject({ name: '', code: '', semester: 1, examDate: '', maxInternalMarks: 30 });
      fetchSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding subject');
    }
  };

  const handleMarkAttendance = async (subjectId, attended) => {
    try {
      const res = await markAttendance(subjectId, attended);
      // update local state immediately for snappy UI
      setSubjects(prev => prev.map(s => s._id === subjectId ? res.data : s));
    } catch (err) {
      alert('Error marking attendance');
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!confirm('Delete this subject? All its data will be lost.')) return;
    try {
      await deleteSubject(id);
      fetchSubjects();
    } catch (err) {
      alert('Error deleting subject');
    }
  };

  const handleSaveMarks = async (subjectId) => {
    try {
      await updateSubject(subjectId, marksData);
      setEditingMarks(null);
      fetchSubjects();
    } catch (err) {
      alert('Error saving marks');
    }
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    try {
      await addAssignment(newAssignment);
      setShowAssignmentForm(false);
      setNewAssignment({ title: '', description: '', dueDate: '', subject: '', priority: 'medium' });
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding assignment');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleAssignment(id);
      setAssignments(prev => prev.map(a => a._id === id ? res.data : a));
    } catch (err) {
      alert('Error updating assignment');
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      await deleteAssignment(id);
      setAssignments(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      alert('Error deleting assignment');
    }
  };

  // calculate attendance percentage
  const getAttendancePct = (subject) => {
    if (subject.totalClasses === 0) return 0;
    return Math.round((subject.attendedClasses / subject.totalClasses) * 100);
  };

  // how many classes can we miss and still stay above 75%?
  const classesCanMiss = (subject) => {
    if (subject.totalClasses === 0) return 'N/A';
    // solve: (attended) / (total + x) >= 0.75
    // max misses before dropping below 75
    const canMiss = Math.floor((subject.attendedClasses - 0.75 * subject.totalClasses) / 0.75);
    return canMiss > 0 ? canMiss : 0;
  };

  // how many classes need to attend to reach 75%?
  const classesNeeded = (subject) => {
    const pct = getAttendancePct(subject);
    if (pct >= 75) return 0;
    // solve: (attended + x) / (total + x) >= 0.75
    const needed = Math.ceil((0.75 * subject.totalClasses - subject.attendedClasses) / 0.25);
    return needed > 0 ? needed : 0;
  };

  // average of internal marks
  const getAverageInternals = (subject) => {
    const marks = [subject.internal1, subject.internal2, subject.internal3].filter(m => m > 0);
    if (marks.length === 0) return 0;
    return (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1);
  };

  const getDaysUntil = (date) => {
    if (!date) return null;
    const diff = new Date(date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getPriorityBadge = (p) => {
    if (p === 'high') return 'bg-red-100 text-red-700';
    if (p === 'medium') return 'bg-amber-100 text-amber-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">📚 Semester Planner</h1>
        <p className="text-slate-500 mt-1">Track attendance, assignments and exams all in one place</p>
      </div>

      {/* quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 text-center">
          <p className="text-2xl font-bold text-indigo-600">{subjects.length}</p>
          <p className="text-xs text-slate-500 mt-1">Subjects</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-100 text-center">
          <p className="text-2xl font-bold text-red-500">
            {subjects.filter(s => getAttendancePct(s) < 75 && s.totalClasses > 0).length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Attendance Alerts</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-100 text-center">
          <p className="text-2xl font-bold text-amber-500">
            {assignments.filter(a => !a.isCompleted).length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Pending Tasks</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-100 text-center">
          <p className="text-2xl font-bold text-green-500">
            {assignments.filter(a => a.isCompleted).length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Completed</p>
        </div>
      </div>

      {/* tabs */}
      <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
        {['subjects', 'assignments'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t === 'subjects' ? '📗 Subjects' : '📝 Assignments'}
          </button>
        ))}
      </div>

      {/* SUBJECTS TAB */}
      {tab === 'subjects' && (
        <div>
          <button
            onClick={() => setShowSubjectForm(!showSubjectForm)}
            className="mb-4 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            {showSubjectForm ? 'Cancel' : '+ Add Subject'}
          </button>

          {showSubjectForm && (
            <form onSubmit={handleAddSubject} className="bg-white rounded-2xl p-6 border border-slate-100 mb-6">
              <h3 className="font-bold text-slate-800 mb-4">Add Subject</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject Name *</label>
                  <input
                    type="text"
                    value={newSubject.name}
                    onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                    required placeholder="e.g. Data Structures"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject Code</label>
                  <input
                    type="text"
                    value={newSubject.code}
                    onChange={e => setNewSubject({ ...newSubject, code: e.target.value })}
                    placeholder="e.g. CS301"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                  <select
                    value={newSubject.semester}
                    onChange={e => setNewSubject({ ...newSubject, semester: parseInt(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Exam Date</label>
                  <input
                    type="date"
                    value={newSubject.examDate}
                    onChange={e => setNewSubject({ ...newSubject, examDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Max Internal Marks</label>
                  <input
                    type="number"
                    value={newSubject.maxInternalMarks}
                    onChange={e => setNewSubject({ ...newSubject, maxInternalMarks: parseInt(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <button type="submit" className="mt-4 bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700">
                Add Subject
              </button>
            </form>
          )}

          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading...</div>
          ) : subjects.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">📗</p>
              <p>No subjects added yet. Add your first subject!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {subjects.map(subject => {
                const pct = getAttendancePct(subject);
                const isLow = pct < 75 && subject.totalClasses > 0;
                const needed = classesNeeded(subject);
                const canMiss = classesCanMiss(subject);
                const daysToExam = getDaysUntil(subject.examDate);
                const isEditingThisMarks = editingMarks === subject._id;

                return (
                  <div key={subject._id} className={`bg-white rounded-2xl p-5 border ${isLow ? 'border-red-200' : 'border-slate-100'}`}>
                    <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-800">{subject.name}</h3>
                          {subject.code && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{subject.code}</span>}
                          {isLow && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">⚠️ Low attendance</span>}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Semester {subject.semester}</p>
                        {daysToExam !== null && (
                          <p className={`text-xs mt-1 font-medium ${daysToExam <= 7 ? 'text-red-600' : daysToExam <= 14 ? 'text-amber-600' : 'text-green-600'}`}>
                            🎯 Exam in {daysToExam} days
                          </p>
                        )}
                      </div>
                      <button onClick={() => handleDeleteSubject(subject._id)} className="text-red-400 hover:text-red-600 text-sm">
                        🗑️
                      </button>
                    </div>

                    {/* attendance section */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700">Attendance</span>
                        <span className={`text-sm font-bold ${pct < 75 ? 'text-red-600' : 'text-green-600'}`}>
                          {pct}% ({subject.attendedClasses}/{subject.totalClasses})
                        </span>
                      </div>
                      {/* progress bar */}
                      <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                        <div
                          className={`h-2 rounded-full transition-all ${pct < 75 ? 'bg-red-500' : 'bg-green-500'}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleMarkAttendance(subject._id, true)}
                          className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200 font-medium"
                        >
                          ✅ Present
                        </button>
                        <button
                          onClick={() => handleMarkAttendance(subject._id, false)}
                          className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200 font-medium"
                        >
                          ❌ Absent
                        </button>
                        {needed > 0 ? (
                          <span className="text-xs text-red-500">Attend {needed} more to reach 75%</span>
                        ) : (
                          <span className="text-xs text-green-600">Can miss {canMiss} more</span>
                        )}
                      </div>
                    </div>

                    {/* internal marks */}
                    <div className="border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-700">Internal Marks</span>
                        <button
                          onClick={() => {
                            if (isEditingThisMarks) {
                              handleSaveMarks(subject._id);
                            } else {
                              setEditingMarks(subject._id);
                              setMarksData({
                                internal1: subject.internal1,
                                internal2: subject.internal2,
                                internal3: subject.internal3
                              });
                            }
                          }}
                          className="text-xs text-indigo-600 hover:underline"
                        >
                          {isEditingThisMarks ? 'Save' : 'Edit'}
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3].map(n => (
                          <div key={n} className="bg-slate-50 rounded-xl p-2 text-center">
                            <p className="text-xs text-slate-400">Internal {n}</p>
                            {isEditingThisMarks ? (
                              <input
                                type="number"
                                value={marksData[`internal${n}`] || 0}
                                onChange={e => setMarksData({ ...marksData, [`internal${n}`]: parseFloat(e.target.value) || 0 })}
                                min="0" max={subject.maxInternalMarks}
                                className="w-full text-center text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-1 py-0.5 mt-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            ) : (
                              <p className="text-lg font-bold text-slate-800">
                                {subject[`internal${n}`] || 0}
                                <span className="text-xs text-slate-400">/{subject.maxInternalMarks}</span>
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        Average: <span className="font-semibold text-slate-700">{getAverageInternals(subject)}/{subject.maxInternalMarks}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ASSIGNMENTS TAB */}
      {tab === 'assignments' && (
        <div>
          <button
            onClick={() => setShowAssignmentForm(!showAssignmentForm)}
            className="mb-4 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            {showAssignmentForm ? 'Cancel' : '+ Add Assignment'}
          </button>

          {showAssignmentForm && (
            <form onSubmit={handleAddAssignment} className="bg-white rounded-2xl p-6 border border-slate-100 mb-6">
              <h3 className="font-bold text-slate-800 mb-4">Add Assignment</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                  <input
                    type="text"
                    value={newAssignment.title}
                    onChange={e => setNewAssignment({ ...newAssignment, title: e.target.value })}
                    required placeholder="Assignment title"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Due Date *</label>
                  <input
                    type="date"
                    value={newAssignment.dueDate}
                    onChange={e => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={newAssignment.priority}
                    onChange={e => setNewAssignment({ ...newAssignment, priority: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject (optional)</label>
                  <select
                    value={newAssignment.subject}
                    onChange={e => setNewAssignment({ ...newAssignment, subject: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">No subject</option>
                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={newAssignment.description}
                    onChange={e => setNewAssignment({ ...newAssignment, description: e.target.value })}
                    placeholder="Brief notes..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <button type="submit" className="mt-4 bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700">
                Add Assignment
              </button>
            </form>
          )}

          {assignments.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">📝</p>
              <p>No assignments yet. Add one!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* pending first */}
              {['pending', 'done'].map(group => {
                const list = group === 'pending'
                  ? assignments.filter(a => !a.isCompleted)
                  : assignments.filter(a => a.isCompleted);

                if (list.length === 0) return null;

                return (
                  <div key={group}>
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      {group === 'pending' ? `Pending (${list.length})` : `Completed (${list.length})`}
                    </h3>
                    <div className="space-y-2">
                      {list.map(a => {
                        const days = getDaysUntil(a.dueDate);
                        const isOverdue = days !== null && days < 0;
                        return (
                          <div
                            key={a._id}
                            className={`flex items-center gap-4 p-4 bg-white rounded-2xl border ${a.isCompleted ? 'opacity-60 border-slate-100' : isOverdue ? 'border-red-200' : 'border-slate-100'} transition-all`}
                          >
                            {/* checkbox */}
                            <button
                              onClick={() => handleToggle(a._id)}
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${a.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-indigo-500'}`}
                            >
                              {a.isCompleted && <span className="text-xs">✓</span>}
                            </button>

                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${a.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {a.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                {a.subject?.name && (
                                  <span className="text-xs text-slate-400">{a.subject.name}</span>
                                )}
                                {a.description && (
                                  <span className="text-xs text-slate-400">· {a.description}</span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityBadge(a.priority)}`}>
                                {a.priority}
                              </span>
                              {!a.isCompleted && days !== null && (
                                <span className={`text-xs font-medium ${isOverdue ? 'text-red-600' : days <= 2 ? 'text-amber-600' : 'text-slate-500'}`}>
                                  {isOverdue ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d`}
                                </span>
                              )}
                              <button
                                onClick={() => handleDeleteAssignment(a._id)}
                                className="text-slate-300 hover:text-red-400 text-sm"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Planner;
