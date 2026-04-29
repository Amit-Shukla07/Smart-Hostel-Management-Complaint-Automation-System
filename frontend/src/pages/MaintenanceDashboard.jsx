import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyAssignments, updateAssignment } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatsCard from '../components/StatsCard';
import toast from 'react-hot-toast';
import { HiOutlineClipboardList, HiOutlineClock, HiOutlineCheckCircle, HiOutlineLocationMarker, HiOutlineUser, HiOutlineSearch } from 'react-icons/hi';
import { MdElectricalServices, MdPlumbing, MdWifi, MdMeetingRoom, MdMoreHoriz, MdOutlineConstruction } from 'react-icons/md';

const categoryIcons = { electricity: <MdElectricalServices />, plumbing: <MdPlumbing />, internet: <MdWifi />, room_issue: <MdMeetingRoom />, other: <MdMoreHoriz /> };
const priorityBorder = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };
const priorityDot = { high: 'bg-red-400', medium: 'bg-amber-400', low: 'bg-emerald-400' };
const priorityLabel = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-emerald-400' };

const SkeletonCard = () => (
  <div className="glass-card-static p-6 space-y-4">
    <div className="flex items-center gap-3"><div className="skeleton w-10 h-10 rounded-xl"></div><div className="space-y-2 flex-1"><div className="skeleton h-3.5 w-28 rounded"></div><div className="skeleton h-2.5 w-20 rounded"></div></div></div>
    <div className="skeleton h-3 w-full rounded"></div><div className="skeleton h-9 w-36 rounded-lg"></div>
  </div>
);

const MaintenanceDashboard = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchAssignments(); }, []);
  const fetchAssignments = async () => {
    try { const res = await getMyAssignments(); setAssignments(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleUpdate = async (id, status) => {
    try { await updateAssignment(id, { status }); toast.success(status === 'completed' ? 'Completed! 🎉' : 'Updated!'); fetchAssignments(); }
    catch { toast.error('Failed'); }
  };

  const stats = { total: assignments.length, assigned: assignments.filter(a=>a.status==='assigned').length, inProgress: assignments.filter(a=>a.status==='in_progress').length, completed: assignments.filter(a=>a.status==='completed').length };

  const filtered = assignments
    .filter(a => filter === 'all' || a.status === filter)
    .filter(a => { if (!search.trim()) return true; const q = search.toLowerCase(); return a.complaint?.description?.toLowerCase().includes(q) || a.complaint?.category?.toLowerCase().includes(q) || a.complaint?.roomNumber?.toLowerCase().includes(q) || a.complaint?.student?.name?.toLowerCase().includes(q); });

  const filters = [
    { key: 'all', label: 'All', count: assignments.length },
    { key: 'assigned', label: 'Assigned', count: stats.assigned },
    { key: 'in_progress', label: 'In Progress', count: stats.inProgress },
    { key: 'completed', label: 'Completed', count: stats.completed },
  ];

  if (loading) {
    return (
      <div className="page-container">
        <div className="space-y-3 mb-10"><div className="skeleton h-8 w-48 rounded-lg"></div><div className="skeleton h-4 w-36 rounded"></div></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">{[1,2,3,4].map(i=><div key={i} className="skeleton h-[76px] rounded-xl"></div>)}</div>
        <div className="grid gap-6 md:grid-cols-2">{[1,2,3].map(i=><SkeletonCard key={i}/>)}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-10 animate-fadeInUp">
        <h1 className="text-2xl sm:text-[28px] font-bold text-white tracking-tight">🔧 <span className="gradient-text">My Assignments</span></h1>
        <p className="text-slate-400 text-[13px] mt-2">Welcome, {user?.name} • Manage and resolve tasks</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-24">
        <StatsCard icon={<HiOutlineClipboardList />} label="Total" value={stats.total} color="indigo" delay={0} />
        <StatsCard icon={<MdOutlineConstruction />}  label="Assigned" value={stats.assigned} color="amber" delay={60} />
        <StatsCard icon={<HiOutlineClock />}          label="In Progress" value={stats.inProgress} color="blue" delay={120} />
        <StatsCard icon={<HiOutlineCheckCircle />}    label="Completed" value={stats.completed} color="green" delay={180} />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center mb-20 animate-fadeInUp" style={{ animationDelay: '0.15s', animationFillMode: 'forwards', opacity: 0 }}>
        <div className="search-bar w-full xl:w-[500px] shrink-0">
          <HiOutlineSearch className="search-icon text-2xl left-5 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field !pl-16 py-5 text-[16px] tracking-wide shadow-lg" placeholder="Search assignments..." />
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
      {filtered.length === 0 ? (
        <div className="glass-card-static p-16 text-center animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-5"><MdOutlineConstruction className="text-3xl text-slate-600" /></div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No assignments found</h3>
          <p className="text-[13px] text-slate-500">{search ? `No results for "${search}"` : 'No tasks assigned yet.'}</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:gap-10 md:grid-cols-2 xl:grid-cols-2">
          {filtered.map((a, i) => (
            <div key={a._id} className={`glass-card p-8 sm:p-10 opacity-0 animate-fadeInUp ${priorityBorder[a.complaint?.priority] || ''}`} style={{ animationDelay: `${i*60}ms`, animationFillMode: 'forwards' }}>
              {/* Header */}
              <div className="flex items-start justify-between gap-6 mb-6">
                <div className="flex items-center gap-5 min-w-0">
                  <div className={`category-${a.complaint?.category} w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0`}>{categoryIcons[a.complaint?.category] || categoryIcons.other}</div>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-bold text-white capitalize leading-tight truncate tracking-wide">{a.complaint?.category?.replace('_', ' ')}</h3>
                    <span className={`inline-flex items-center gap-2 text-[13px] font-bold mt-2 tracking-wide ${priorityLabel[a.complaint?.priority]}`}>
                      <span className={`w-2 h-2 rounded-full shadow-sm ${priorityDot[a.complaint?.priority]}`}></span>
                      {a.complaint?.priority} priority
                    </span>
                  </div>
                </div>
                <div className="shrink-0"><StatusBadge status={a.status} createdAt={a.createdAt} /></div>
              </div>

              <p className="text-[15px] text-slate-300/90 mb-6 leading-[1.8] tracking-wide">{a.complaint?.description}</p>

              <div className="flex items-center gap-3.5 mb-6 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 bg-slate-800/60 rounded-lg px-3.5 py-2"><HiOutlineLocationMarker className="text-[15px] text-slate-500" /> {a.complaint?.roomNumber}</span>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-400 bg-slate-800/60 rounded-lg px-3.5 py-2"><HiOutlineUser className="text-[15px] text-slate-500" /> {a.complaint?.student?.name || 'Student'}</span>
              </div>

              {a.notes && (
                <div className="text-[14px] text-slate-400 mb-6 bg-indigo-500/5 border border-indigo-500/10 rounded-xl px-5 py-3.5 tracking-wide flex items-center gap-3">
                  <span className="text-lg">📝</span> 
                  <span>{a.notes}</span>
                </div>
              )}

              {a.status !== 'completed' ? (
                <div className="flex gap-4 pt-5 mt-4 border-t border-slate-700/30">
                  {a.status === 'assigned' && <button onClick={() => handleUpdate(a._id, 'in_progress')} className="btn-secondary text-[14px] py-3 px-8 font-bold tracking-wide shadow-lg cursor-pointer">▶ Start Working</button>}
                  <button onClick={() => handleUpdate(a._id, 'completed')} className="btn-success text-[14px] py-3 px-8 font-bold tracking-wide shadow-lg shadow-emerald-500/20 cursor-pointer">✓ Mark Complete</button>
                </div>
              ) : (
                <p className="text-[14px] text-emerald-400 font-bold pt-5 mt-4 border-t border-slate-700/30 tracking-wide">✅ Completed {a.completedAt && `on ${new Date(a.completedAt).toLocaleDateString()}`}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MaintenanceDashboard;
