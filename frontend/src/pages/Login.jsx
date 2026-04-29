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
    <div 
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        backgroundImage: "url('/infra12.png')",
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-slate-950/80"></div>

      {/* Background blurs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[420px] h-[420px] rounded-full bg-indigo-600/20 blur-[100px]"></div>
        <div className="absolute -bottom-40 -left-40 w-[420px] h-[420px] rounded-full bg-purple-600/20 blur-[100px]"></div>
      </div>

      <div className="w-full max-w-[540px] relative z-10 animate-fadeInUp">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform">
            <HiOutlineLogin className="text-white text-2xl" />
          </Link>
          <h1 className="text-3xl font-bold gradient-text tracking-tight">HostelHub</h1>
          <p className="text-slate-400 text-sm mt-1.5">Smart Hostel Management System</p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Login Card */}
          <div className="glass-card-static p-7">
          <h2 className="text-lg font-semibold text-white mb-5">Welcome Back</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
              <div className="relative">
                <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-base" />
                <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field !pl-11" placeholder="you@hostel.com" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-base" />
                <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field !pl-11" placeholder="••••••" required />
              </div>
            </div>
            <button id="login-submit" type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-4">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><HiOutlineLogin /> Sign In</>}
            </button>
          </form>

          <p className="text-center text-[13px] text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Register here</Link>
          </p>
        </div>

        {/* Demo Credentials — clickable */}
        <div className="glass-card-static p-4 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
          <p className="text-[10px] text-slate-500 font-semibold mb-3 uppercase tracking-wider">Quick Demo Login</p>
          <div className="grid grid-cols-1 gap-2">
            {[
              { icon: '👨‍🎓', label: 'Student', email: 'rahul@hostel.com', pw: 'student123' },
              { icon: '🛡️', label: 'Warden', email: 'warden@hostel.com', pw: 'warden123' },
              { icon: '🔧', label: 'Staff', email: 'raju@hostel.com', pw: 'staff123' },
              { icon: '⚙️', label: 'Admin', email: 'admin@hostel.com', pw: 'admin123' },
            ].map(d => (
              <button
                key={d.email}
                onClick={() => fillDemo(d.email, d.pw)}
                className="flex items-center gap-3 text-left px-3 py-2 rounded-lg hover:bg-slate-700/30 transition-all text-[12px] group cursor-pointer w-full"
              >
                <span>{d.icon}</span>
                <span className="text-slate-500 w-16 font-medium">{d.label}</span>
                <span className="text-slate-400 group-hover:text-slate-300 transition-colors">{d.email}</span>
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
