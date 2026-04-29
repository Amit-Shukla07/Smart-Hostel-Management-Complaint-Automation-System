import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineHome, HiOutlineLogout, HiOutlineViewGrid, HiOutlineOfficeBuilding, HiOutlineCalendar } from 'react-icons/hi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'student': return '/student';
      case 'admin': case 'warden': return '/admin';
      case 'maintenance': return '/maintenance';
      default: return '/login';
    }
  };

  const roleBadge = {
    student:     'bg-blue-500/15 text-blue-400 border-blue-500/25',
    admin:       'bg-red-500/15 text-red-400 border-red-500/25',
    warden:      'bg-amber-500/15 text-amber-400 border-amber-500/25',
    maintenance: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  };

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-700/40" style={{
      background: 'rgba(11, 17, 32, 0.82)',
      backdropFilter: 'blur(20px)',
    }}>
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-[60px]">
          {/* Logo */}
          <Link to={getDashboardLink()} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/15 group-hover:shadow-indigo-500/30 transition-shadow duration-300">
              <HiOutlineHome className="text-white text-[15px]" />
            </div>
            <span className="text-[17px] font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent hidden sm:block tracking-tight">
              HostelHub
            </span>
          </Link>

          {/* Center Links (Admin/Warden only) */}
          {(user.role === 'admin' || user.role === 'warden') ? (
            <div className="hidden md:flex items-center gap-6 justify-center flex-1 mx-4">
              <Link 
                to="/admin" 
                className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors ${location.pathname === '/admin' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <HiOutlineViewGrid className="text-[16px]" /> Dashboard
              </Link>
              <Link 
                to="/rooms" 
                className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors ${location.pathname === '/rooms' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <HiOutlineOfficeBuilding className="text-[16px]" /> Rooms
              </Link>
              <Link 
                to="/schedules" 
                className={`flex items-center gap-1.5 text-[13px] font-medium transition-colors ${location.pathname === '/schedules' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <HiOutlineCalendar className="text-[16px]" /> Schedules
              </Link>
            </div>
          ) : (
            <div className="flex-1"></div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border capitalize tracking-wide ${roleBadge[user.role] || ''}`}>
              {user.role}
            </span>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-700/50">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[11px] font-bold shadow-sm">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-[13px] font-medium text-slate-300 hidden md:block">{user.name}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] text-slate-500 hover:text-red-400 hover:bg-red-500/8 transition-all duration-200 cursor-pointer ml-1"
            >
              <HiOutlineLogout className="text-[15px]" />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
