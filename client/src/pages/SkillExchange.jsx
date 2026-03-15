import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAllSkills, getMySkills, addSkill, deleteSkill,
  requestSession, getMySessions, updateSessionStatus, rateSession
} from '../services/api';

const CATEGORIES = ['All', 'Programming', 'Design', 'Math', 'Language', 'Science', 'Music', 'Other'];

const SkillExchange = () => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('browse'); // browse | my-skills | sessions
  const [skills, setSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('');

  // add skill form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSkill, setNewSkill] = useState({
    title: '', description: '', category: 'Programming',
    type: 'teach', creditsPerSession: 2
  });

  // session request state
  const [requestingSkill, setRequestingSkill] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');

  // rating state
  const [ratingSession, setRatingSession] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  useEffect(() => {
    if (tab === 'browse') fetchAllSkills();
    if (tab === 'my-skills') fetchMySkills();
    if (tab === 'sessions') fetchSessions();
  }, [tab]);

  const fetchAllSkills = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const res = await getAllSkills(params);
      setSkills(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMySkills = async () => {
    try {
      const res = await getMySkills();
      setMySkills(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await getMySessions();
      setSessions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await addSkill(newSkill);
      setShowAddForm(false);
      setNewSkill({ title: '', description: '', category: 'Programming', type: 'teach', creditsPerSession: 2 });
      fetchMySkills();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding skill');
    }
  };

  const handleDeleteSkill = async (id) => {
    if (!confirm('Delete this skill?')) return;
    try {
      await deleteSkill(id);
      fetchMySkills();
    } catch (err) {
      alert('Error deleting skill');
    }
  };

  const handleRequestSession = async () => {
    if (!requestingSkill) return;
    try {
      await requestSession({ skillId: requestingSkill._id, message: requestMessage });
      alert('Session requested!');
      setRequestingSkill(null);
      setRequestMessage('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error requesting session');
    }
  };

  const handleSessionAction = async (sessionId, status) => {
    try {
      await updateSessionStatus(sessionId, status);
      // refresh credits in context
      const updatedCredits = status === 'accepted'
        ? { credits: user.credits + sessions.find(s => s._id === sessionId)?.creditsUsed }
        : {};
      if (Object.keys(updatedCredits).length) updateUser(updatedCredits);
      fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleRate = async () => {
    try {
      await rateSession(ratingSession._id, { rating: ratingValue, comment: ratingComment });
      setRatingSession(null);
      fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || 'Error rating');
    }
  };

  // filter skills by category on frontend
  const filteredSkills = skills.filter(s => {
    if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
    return true;
  });

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700'
    };
    return colors[status] || 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">🤝 Skill Exchange</h1>
        <p className="text-slate-500 mt-1">Teach what you know · Learn what you need · Earn credits</p>
      </div>

      {/* credit balance banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-4 mb-6 text-white flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80">Your Credit Balance</p>
          <p className="text-3xl font-bold">{user?.credits} <span className="text-base font-normal opacity-80">credits</span></p>
        </div>
        <div className="text-4xl opacity-60">⭐</div>
      </div>

      {/* tabs */}
      <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
        {['browse', 'my-skills', 'sessions'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {t.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* BROWSE TAB */}
      {tab === 'browse' && (
        <div>
          {/* filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => setCategoryFilter(c)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${categoryFilter === c ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); }}
              className="text-xs px-3 py-1.5 rounded-full border border-slate-200 bg-white text-slate-600 focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="teach">Teaching</option>
              <option value="learn">Seeking to learn</option>
            </select>
            <button onClick={fetchAllSkills} className="text-xs px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-full font-medium hover:bg-indigo-100">
              Apply filters
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading skills...</div>
          ) : filteredSkills.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-4xl mb-3">🔍</p>
              <p>No skills found. Try different filters!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSkills.map(skill => (
                <div key={skill._id} className="bg-white rounded-2xl p-5 border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${skill.type === 'teach' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {skill.type === 'teach' ? '✨ Teaching' : '📖 Wants to learn'}
                    </span>
                    <span className="text-xs text-slate-400">{skill.category}</span>
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">{skill.title}</h3>
                  {skill.description && (
                    <p className="text-xs text-slate-500 mb-3 line-clamp-2">{skill.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{skill.user?.name}</p>
                      <p className="text-xs text-slate-400">{skill.user?.department} · Yr {skill.user?.year}</p>
                    </div>
                    {skill.type === 'teach' && skill.user?._id !== user?._id && (
                      <button
                        onClick={() => setRequestingSkill(skill)}
                        className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Request ({skill.creditsPerSession}⭐)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MY SKILLS TAB */}
      {tab === 'my-skills' && (
        <div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="mb-4 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            {showAddForm ? 'Cancel' : '+ Add Skill'}
          </button>

          {showAddForm && (
            <form onSubmit={handleAddSkill} className="bg-white rounded-2xl p-6 border border-slate-100 mb-6 space-y-4">
              <h3 className="font-bold text-slate-800">Add New Skill</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Skill Title</label>
                  <input
                    type="text"
                    value={newSkill.title}
                    onChange={e => setNewSkill({ ...newSkill, title: e.target.value })}
                    required
                    placeholder="e.g. React.js, Python, Guitar"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newSkill.category}
                    onChange={e => setNewSkill({ ...newSkill, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {CATEGORIES.slice(1).map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <select
                    value={newSkill.type}
                    onChange={e => setNewSkill({ ...newSkill, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="teach">I can teach this</option>
                    <option value="learn">I want to learn this</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Credits per session</label>
                  <input
                    type="number"
                    value={newSkill.creditsPerSession}
                    onChange={e => setNewSkill({ ...newSkill, creditsPerSession: parseInt(e.target.value) })}
                    min="1" max="10"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (optional)</label>
                <textarea
                  value={newSkill.description}
                  onChange={e => setNewSkill({ ...newSkill, description: e.target.value })}
                  placeholder="Tell others what you'll cover..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>
              <button type="submit" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700">
                Add Skill
              </button>
            </form>
          )}

          {mySkills.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">🎯</p>
              <p>You haven't added any skills yet.</p>
              <p className="text-sm mt-1">Add skills to teach or list what you want to learn!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mySkills.map(skill => (
                <div key={skill._id} className="bg-white rounded-2xl p-5 border border-slate-100 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${skill.type === 'teach' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {skill.type === 'teach' ? 'Teaching' : 'Learning'}
                      </span>
                      <span className="text-xs text-slate-400">{skill.category}</span>
                    </div>
                    <h3 className="font-semibold text-slate-800">{skill.title}</h3>
                    {skill.description && <p className="text-xs text-slate-500 mt-1">{skill.description}</p>}
                    <p className="text-xs text-amber-600 mt-2">⭐ {skill.creditsPerSession} credits/session</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSkill(skill._id)}
                    className="text-red-400 hover:text-red-600 text-sm ml-3"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SESSIONS TAB */}
      {tab === 'sessions' && (
        <div>
          {sessions.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-4xl mb-3">📬</p>
              <p>No session requests yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map(s => {
                const isTeacher = s.teacher?._id === user?._id || s.teacher === user?._id;
                return (
                  <div key={s._id} className="bg-white rounded-2xl p-5 border border-slate-100">
                    <div className="flex items-start justify-between flex-wrap gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">{s.skill?.title}</h3>
                        <p className="text-sm text-slate-500 mt-0.5">
                          {s.requester?.name} wants to learn from {s.teacher?.name}
                        </p>
                        {s.message && (
                          <p className="text-xs text-slate-400 mt-1 italic">"{s.message}"</p>
                        )}
                        <p className="text-xs text-amber-600 mt-2">⭐ {s.creditsUsed} credits</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(s.status)}`}>
                          {s.status}
                        </span>
                        {/* teacher actions for pending */}
                        {isTeacher && s.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSessionAction(s._id, 'accepted')}
                              className="text-xs bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleSessionAction(s._id, 'rejected')}
                              className="text-xs bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {/* requester can rate accepted sessions */}
                        {!isTeacher && s.status === 'accepted' && !s.rating && (
                          <button
                            onClick={() => setRatingSession(s)}
                            className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700"
                          >
                            Rate Session
                          </button>
                        )}
                        {s.rating && (
                          <span className="text-xs text-amber-600">{'⭐'.repeat(s.rating)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* REQUEST SESSION MODAL */}
      {requestingSkill && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="font-bold text-slate-800 mb-1">Request Session</h3>
            <p className="text-sm text-slate-500 mb-4">
              Learn <strong>{requestingSkill.title}</strong> from <strong>{requestingSkill.user?.name}</strong>
            </p>
            <div className="bg-amber-50 rounded-xl p-3 mb-4 text-sm text-amber-700">
              ⭐ This will use <strong>{requestingSkill.creditsPerSession} credits</strong>. You have {user?.credits}.
            </div>
            <textarea
              value={requestMessage}
              onChange={e => setRequestMessage(e.target.value)}
              placeholder="Add a message (optional) - what you want to learn..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleRequestSession}
                disabled={user?.credits < requestingSkill.creditsPerSession}
                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send Request
              </button>
              <button
                onClick={() => setRequestingSkill(null)}
                className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RATING MODAL */}
      {ratingSession && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="font-bold text-slate-800 mb-4">Rate this session</h3>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setRatingValue(n)}
                  className={`text-2xl transition-transform hover:scale-110 ${n <= ratingValue ? 'opacity-100' : 'opacity-30'}`}
                >
                  ⭐
                </button>
              ))}
            </div>
            <textarea
              value={ratingComment}
              onChange={e => setRatingComment(e.target.value)}
              placeholder="Leave a comment (optional)"
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={handleRate} className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700">
                Submit Rating
              </button>
              <button onClick={() => setRatingSession(null)} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillExchange;
