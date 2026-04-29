import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineLogin } from 'react-icons/hi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      login(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      switch (res.data.user.role) {
        case 'student': navigate('/student'); break;
        case 'admin': case 'warden': navigate('/admin'); break;
        case 'maintenance': navigate('/maintenance'); break;
        default: navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill demo credentials
  const fillDemo = (em, pw) => { setEmail(em); setPassword(pw); };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">

      {/* Top Left Logo */}
      <div className="absolute top-8 left-8 z-20 animate-fadeIn">
        <Link to="/" className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <HiOutlineLogin className="text-white text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold gradient-text tracking-[0.15em] uppercase">HostelHub</h1>
            <p className="text-slate-400 text-[11px] tracking-[0.1em] uppercase mt-0.5 font-medium">Smart Hostel System</p>
          </div>
        </Link>
      </div>

      {/* Background blurs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[420px] h-[420px] rounded-full bg-indigo-600/20 blur-[100px]"></div>
        <div className="absolute -bottom-40 -left-40 w-[420px] h-[420px] rounded-full bg-purple-600/20 blur-[100px]"></div>
      </div>

      <div className="w-full max-w-[540px] relative z-10 animate-fadeInUp">


        <div className="flex flex-col gap-8">
          {/* Login Card */}
          <div className="glass-card-static p-8 sm:p-10">
            <h2 className="text-xl font-bold text-white mb-8 text-center">Welcome Back</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-7">
              <div>
                <label className="block text-[13px] font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Email</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg" />
                  <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field !pl-12 py-3.5 text-[15px]" placeholder="you@hostel.com" required />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-400 mb-2.5 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg" />
                  <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field !pl-12 py-3.5 text-[15px]" placeholder="••••••" required />
                </div>
              </div>
              <button id="login-submit" type="submit" disabled={loading} className="btn-primary w-full py-4 text-[15px] font-bold flex items-center justify-center gap-2 disabled:opacity-50 mt-4 shadow-lg shadow-indigo-500/20">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><HiOutlineLogin className="text-xl" /> Sign In</>}
              </button>
            </form>

            <p className="text-center text-[14px] text-slate-400 mt-8">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">Register here</Link>
            </p>
          </div>

          {/* Demo Credentials — clickable */}
          <div className="glass-card-static p-6 sm:p-8 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
            <p className="text-[11px] text-slate-500 font-bold mb-4 uppercase tracking-[0.1em] text-center">Quick Demo Login</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: '👨‍🎓', label: 'Student', email: 'rahul@hostel.com', pw: 'student123' },
                { icon: '🛡️', label: 'Warden', email: 'warden@hostel.com', pw: 'warden123' },
                { icon: '🔧', label: 'Staff', email: 'raju@hostel.com', pw: 'staff123' },
                { icon: '⚙️', label: 'Admin', email: 'admin@hostel.com', pw: 'admin123' },
              ].map(d => (
                <button
                  key={d.email}
                  onClick={() => fillDemo(d.email, d.pw)}
                  className="flex items-center gap-3 text-left px-4 py-3 rounded-xl bg-slate-800/40 hover:bg-slate-700/60 border border-slate-700/50 hover:border-slate-600 transition-all text-[13px] group cursor-pointer w-full"
                >
                  <span className="text-lg">{d.icon}</span>
                  <div className="flex flex-col">
                    <span className="text-slate-300 font-semibold">{d.label}</span>
                    <span className="text-slate-500 group-hover:text-slate-400 transition-colors text-[11px]">{d.email}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
