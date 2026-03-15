import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Landing = () => {
  const { user } = useAuth();

  // if already logged in, go to dashboard
  if (user) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* navbar */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            C
          </div>
          <span className="font-bold text-xl text-slate-800">CampusOS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-slate-600 hover:text-slate-800 font-medium text-sm px-4 py-2">
            Login
          </Link>
          <Link to="/register" className="bg-indigo-600 text-white text-sm font-medium px-5 py-2 rounded-xl hover:bg-indigo-700 transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* hero section */}
      <section className="text-center px-4 py-20 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <span>🎓</span>
          Built for students, by students
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
          Your Campus Life,{' '}
          <span className="text-indigo-600">All in One Place</span>
        </h1>
        <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          Manage academics, exchange skills with peers, split expenses with roommates — everything you need to survive (and thrive) in college.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="bg-indigo-600 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-700 transition-all hover:scale-105 shadow-lg shadow-indigo-200"
          >
            Create Free Account
          </Link>
          <Link
            to="/login"
            className="bg-white text-slate-700 font-semibold px-8 py-4 rounded-2xl border border-slate-200 hover:border-indigo-300 transition-all"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* features grid */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Everything you need</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: '🤝',
              title: 'Skill Exchange',
              desc: 'Teach what you know, learn what you need. Use credits to swap skills with other students.',
              color: 'bg-blue-50 text-blue-600'
            },
            {
              icon: '📚',
              title: 'Semester Planner',
              desc: 'Track attendance, manage assignments, countdown to exams, and monitor your internal marks.',
              color: 'bg-green-50 text-green-600'
            },
            {
              icon: '💸',
              title: 'Expense Splitter',
              desc: 'Create groups with your hostel friends and split bills fairly — equal or custom splits.',
              color: 'bg-orange-50 text-orange-600'
            },
            {
              icon: '📊',
              title: 'Smart Dashboard',
              desc: 'See all your important info at a glance — assignments, sessions, credits and more.',
              color: 'bg-purple-50 text-purple-600'
            }
          ].map((f, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center text-2xl mb-4`}>
                {f.icon}
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* footer */}
      <footer className="text-center py-8 text-slate-400 text-sm">
        <p>CampusOS — Final Year Project · Built with MERN Stack</p>
      </footer>
    </div>
  );
};

export default Landing;
