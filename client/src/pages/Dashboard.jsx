import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboardData } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// small stat card component
const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="bg-white rounded-2xl p-5 border border-slate-100 hover:shadow-sm transition-shadow">
    <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center text-xl mb-3`}>
      {icon}
    </div>
    <p className="text-2xl font-bold text-slate-800">{value}</p>
    <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await getDashboardData();
      setData(res.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDaysUntil = (date) => {
    const diff = new Date(date) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getPriorityColor = (priority) => {
    if (priority === 'high') return 'text-red-600 bg-red-50';
    if (priority === 'medium') return 'text-amber-600 bg-amber-50';
    return 'text-green-600 bg-green-50';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading dashboard...</div>
      </div>
    );
  }

  // attendance chart data
  const attendanceData = data?.attendanceWarnings?.map(s => ({
    name: s.name.slice(0, 10),
    attendance: s.totalClasses > 0
      ? Math.round((s.attendedClasses / s.totalClasses) * 100)
      : 0
  })) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* greeting */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 mt-1">Here's what's happening today</p>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="⭐"
          label="Credits Balance"
          value={user?.credits}
          color="bg-amber-50"
          sub="Use for skill sessions"
        />
        <StatCard
          icon="📝"
          label="Pending Tasks"
          value={data?.upcomingAssignments?.length || 0}
          color="bg-blue-50"
          sub="Due this week"
        />
        <StatCard
          icon="⚠️"
          label="Attendance Alerts"
          value={data?.attendanceWarnings?.length || 0}
          color="bg-red-50"
          sub="Below 75%"
        />
        <StatCard
          icon="🤝"
          label="Pending Sessions"
          value={data?.pendingSessions?.length || 0}
          color="bg-green-50"
          sub="Skill exchange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* upcoming assignments */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            📝 Upcoming Assignments
          </h2>
          {data?.upcomingAssignments?.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">No pending assignments 🎉</p>
          ) : (
            <div className="space-y-3">
              {data?.upcomingAssignments?.map(a => (
                <div key={a._id} className="flex items-start justify-between p-3 bg-slate-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{a.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{a.subject?.name || 'No subject'}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(a.priority)}`}>
                      {a.priority}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">
                      {getDaysUntil(a.dueDate) === 0 ? 'Today!' :
                        getDaysUntil(a.dueDate) === 1 ? 'Tomorrow' :
                          `${getDaysUntil(a.dueDate)} days`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* attendance warnings chart */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            📊 Attendance Status
          </h2>
          {attendanceData.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">
              {data?.totalSubjects === 0 ? 'No subjects added yet' : 'All attendance looks good ✅'}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={attendanceData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Attendance']} />
                <Bar dataKey="attendance" radius={[4, 4, 0, 0]}>
                  {attendanceData.map((entry, i) => (
                    <Cell key={i} fill={entry.attendance < 75 ? '#ef4444' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
          {data?.attendanceWarnings?.length > 0 && (
            <p className="text-xs text-red-500 mt-2">⚠️ Red bars are below 75% — attend more classes!</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* upcoming exams */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4">🎯 Upcoming Exams</h2>
          {data?.upcomingExams?.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">No exams in next 30 days</p>
          ) : (
            <div className="space-y-3">
              {data?.upcomingExams?.map(exam => {
                const days = getDaysUntil(exam.examDate);
                return (
                  <div key={exam._id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{exam.name}</p>
                      <p className="text-xs text-slate-400">{exam.code}</p>
                    </div>
                    <div className={`text-center px-3 py-1 rounded-lg ${days <= 3 ? 'bg-red-100 text-red-700' : days <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                      <p className="text-lg font-bold leading-none">{days}</p>
                      <p className="text-xs">days</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* pending skill sessions */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4">🤝 Pending Sessions</h2>
          {data?.pendingSessions?.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">No pending session requests</p>
          ) : (
            <div className="space-y-3">
              {data?.pendingSessions?.map(s => (
                <div key={s._id} className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-sm font-medium text-slate-700">{s.skill?.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {s.requester?.name} → {s.teacher?.name}
                  </p>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                    pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
