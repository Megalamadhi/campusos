import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/api';

const departments = [
  'Computer Science', 'Information Technology', 'Electronics & Communication',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Biotechnology', 'Chemical Engineering', 'Mathematics', 'Physics', 'Other'
];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    department: user?.department || '',
    year: user?.year || 1,
    bio: user?.bio || '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password && formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    if (formData.password && formData.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        department: formData.department,
        year: formData.year,
        bio: formData.bio
      };
      // only send password if they actually typed one
      if (formData.password) payload.password = formData.password;

      const res = await updateProfile(payload);
      updateUser(res.data);
      setSuccess('Profile updated successfully!');
      setEditing(false);
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  // get initials for avatar
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const yearLabel = (y) => {
    const labels = { 1: '1st Year', 2: '2nd Year', 3: '3rd Year', 4: '4th Year' };
    return labels[y] || `Year ${y}`;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">👤 Profile</h1>
        <p className="text-slate-500 mt-1">Manage your account details</p>
      </div>

      {/* profile card */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {/* top banner */}
        <div className="h-24 bg-gradient-to-r from-indigo-500 to-purple-600" />

        {/* avatar + name */}
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="w-20 h-20 bg-indigo-600 rounded-2xl border-4 border-white flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {getInitials(user?.name)}
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${editing ? 'bg-slate-100 text-slate-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {!editing ? (
            /* view mode */
            <div>
              <h2 className="text-xl font-bold text-slate-800">{user?.name}</h2>
              <p className="text-slate-500 mt-0.5">{user?.email}</p>

              <div className="flex flex-wrap gap-2 mt-3">
                <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-medium">
                  {user?.department}
                </span>
                <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                  {yearLabel(user?.year)}
                </span>
              </div>

              {user?.bio && (
                <p className="text-sm text-slate-600 mt-4 leading-relaxed">{user?.bio}</p>
              )}

              {/* stats */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-500">{user?.credits}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Credits</p>
                </div>
                <div className="text-center border-x border-slate-100">
                  <p className="text-2xl font-bold text-indigo-600">{yearLabel(user?.year)}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Current Year</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-500">🎓</p>
                  <p className="text-xs text-slate-400 mt-0.5">{user?.department?.split(' ')[0]}</p>
                </div>
              </div>
            </div>
          ) : (
            /* edit mode */
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              {error && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 text-green-600 text-sm px-4 py-3 rounded-xl border border-green-100">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Year</label>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell other students about yourself..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-sm font-medium text-slate-700 mb-3">Change Password (optional)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">New Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Leave blank to keep current"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat new password"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* credit info card */}
      <div className="mt-4 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-80 font-medium">Your Credit Balance</p>
            <p className="text-4xl font-extrabold mt-1">{user?.credits}</p>
            <p className="text-xs opacity-70 mt-1">Earn by teaching · Spend to learn</p>
          </div>
          <div className="text-5xl opacity-40">⭐</div>
        </div>
      </div>

      {/* how credits work */}
      <div className="mt-4 bg-white rounded-2xl border border-slate-100 p-5">
        <h3 className="font-bold text-slate-800 mb-3">How Credits Work</h3>
        <div className="space-y-2">
          {[
            { icon: '🎁', text: 'Every new account starts with 10 credits' },
            { icon: '✨', text: 'Teach a skill → earn credits when session is accepted' },
            { icon: '📖', text: 'Request to learn a skill → spend credits' },
            { icon: '⭐', text: 'Credits per session depends on what the teacher sets' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-lg">{item.icon}</span>
              <p className="text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
