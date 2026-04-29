import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlinePhone, HiOutlineUserAdd } from 'react-icons/hi';
import { MdOutlineMeetingRoom } from 'react-icons/md';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', roomNumber: '', contact: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await registerUser(form);
      login(res.data.user, res.data.token);
      toast.success('Account created successfully!');
      switch (res.data.user.role) {
        case 'student': navigate('/student'); break;
        case 'admin': case 'warden': navigate('/admin'); break;
        case 'maintenance': navigate('/maintenance'); break;
        default: navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'student', label: 'Student', icon: '🎓' },
    { value: 'warden', label: 'Warden', icon: '🛡️' },
    { value: 'maintenance', label: 'Maintenance', icon: '🔧' },
    { value: 'admin', label: 'Admin', icon: '⚙️' },
  ];

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{
        backgroundImage: "url('/infra12.png')",
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-slate-950/80"></div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[420px] h-[420px] rounded-full bg-purple-600/8 blur-[100px]"></div>
        <div className="absolute -bottom-40 -right-40 w-[420px] h-[420px] rounded-full bg-indigo-600/8 blur-[100px]"></div>
      </div>

      <div className="w-full max-w-[540px] relative z-10 animate-fadeInUp">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20 hover:scale-105 transition-transform">
            <HiOutlineUserAdd className="text-white text-2xl" />
          </Link>
          <h1 className="text-3xl font-bold gradient-text tracking-tight">Create Account</h1>
          <p className="text-slate-400 text-sm mt-1.5">Join the hostel management system</p>
        </div>

        {/* Form Card */}
        <div className="glass-card-static p-7">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <HiOutlineUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="text" name="name" value={form.name} onChange={handleChange} className="input-field !pl-10" placeholder="John Doe" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
              <div className="relative">
                <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field !pl-10" placeholder="you@hostel.com" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field !pl-10" placeholder="Min 6 characters" minLength={6} required />
              </div>
            </div>

            {/* Role Selector — Visual Buttons */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Role</label>
              <div className="grid grid-cols-4 gap-2">
                {roles.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border ${
                      form.role === r.value
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                        : 'border-slate-700 text-slate-500 hover:border-slate-600'
                    }`}
                  >
                    <span className="text-base">{r.icon}</span>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {form.role === 'student' && (
              <div className="animate-slideDown">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Room Number</label>
                <div className="relative">
                  <MdOutlineMeetingRoom className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                  <input type="text" name="roomNumber" value={form.roomNumber} onChange={handleChange} className="input-field !pl-10" placeholder="e.g. A-101" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Contact</label>
              <div className="relative">
                <HiOutlinePhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input type="tel" name="contact" value={form.contact} onChange={handleChange} className="input-field !pl-10" placeholder="9876543210" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50 !mt-10">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><HiOutlineUserAdd /> Create Account</>}
            </button>
          </form>

          <p className="text-center text-[13px] text-slate-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
