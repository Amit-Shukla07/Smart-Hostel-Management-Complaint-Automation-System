import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getComplaints } from '../services/api';
import ComplaintCard from '../components/ComplaintCard';
import StatsCard from '../components/StatsCard';
import { HiOutlinePlus, HiOutlineClipboardList, HiOutlineClock, HiOutlineCheckCircle, HiOutlineExclamation, HiOutlineSearch } from 'react-icons/hi';

const SkeletonCard = () => (
  <div className="glass-card-static p-6 space-y-4">
    <div className="flex items-center gap-3">
      <div className="skeleton w-10 h-10 rounded-xl"></div>
      <div className="space-y-2 flex-1"><div className="skeleton h-3.5 w-28 rounded"></div><div className="skeleton h-2.5 w-20 rounded"></div></div>
      <div className="skeleton h-6 w-20 rounded-full"></div>
    </div>
    <div className="skeleton h-3 w-full rounded"></div>
    <div className="skeleton h-3 w-2/3 rounded"></div>
    <div className="flex gap-2"><div className="skeleton h-6 w-20 rounded-md"></div><div className="skeleton h-6 w-24 rounded-md"></div></div>
  </div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try { const res = await getComplaints(); setComplaints(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'open').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
  };

  const filtered = complaints
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return c.description?.toLowerCase().includes(q) || c.category?.toLowerCase().includes(q) || c.roomNumber?.toLowerCase().includes(q);
    });

  const filters = [
    { key: 'all', label: 'All', count: complaints.length },
    { key: 'open', label: 'Open', count: stats.open },
    { key: 'in_progress', label: 'In Progress', count: stats.inProgress },
    { key: 'resolved', label: 'Resolved', count: stats.resolved },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10 animate-fadeInUp">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-white tracking-tight">
            Hey, <span className="gradient-text">{user?.name}</span> 👋
          </h1>
          <p className="text-slate-400 text-[13px] mt-2">Room {user?.roomNumber || '—'} • Track your complaints</p>
        </div>
        <Link to="/complaint/new" className="btn-primary flex items-center gap-2 text-[13px] shrink-0">
          <HiOutlinePlus className="text-base" /> New Complaint
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-24">
        <StatsCard icon={<HiOutlineClipboardList />} label="Total" value={stats.total} color="indigo" delay={0} />
        <StatsCard icon={<HiOutlineExclamation />}   label="Open" value={stats.open} color="amber" delay={60} />
        <StatsCard icon={<HiOutlineClock />}          label="In Progress" value={stats.inProgress} color="blue" delay={120} />
        <StatsCard icon={<HiOutlineCheckCircle />}    label="Resolved" value={stats.resolved} color="green" delay={180} />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center mb-20 animate-fadeInUp" style={{ animationDelay: '0.15s' }}>
        <div className="search-bar w-full xl:w-[500px] shrink-0">
          <HiOutlineSearch className="search-icon text-2xl left-5 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-16 py-5 text-[16px] tracking-wide shadow-lg" placeholder="Search complaints..." />
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 xl:pb-0 w-full">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`filter-tab ${filter === f.key ? 'filter-tab-active' : ''}`}>
              {f.label}
              <span className="filter-count">{f.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">{[1,2,3,4].map(i => <SkeletonCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card-static p-16 text-center animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-5">
            <HiOutlineClipboardList className="text-3xl text-slate-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No complaints found</h3>
          <p className="text-[13px] text-slate-500 max-w-xs mx-auto">
            {search ? `No results for "${search}"` : filter === 'all' ? 'Submit your first complaint to get started!' : `No ${filter.replace('_', ' ')} complaints.`}
          </p>
          {filter === 'all' && !search && (
            <Link to="/complaint/new" className="btn-primary inline-flex items-center gap-2 mt-6 text-[13px]"><HiOutlinePlus /> File a Complaint</Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((c, i) => <ComplaintCard key={c._id} complaint={c} index={i} />)}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
